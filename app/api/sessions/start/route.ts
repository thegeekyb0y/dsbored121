import { Prisma } from "@/app/generated/prisma/client";
import { handleRouteError } from "@/app/lib/api-error";
import { getRequestSession } from "@/app/lib/request-session";
import { cache, cacheKeys } from "@/app/lib/cache";
import {
  NotFoundError,
  UnauthorizedError,
  validateStrict,
} from "@/app/lib/errors";
import { logger } from "@/app/lib/logger";
import prisma from "@/app/lib/prisma";
import { triggerRoomEvents } from "@/app/lib/pusher-fanout";
import { roomChannel } from "@/app/lib/pusher-channels";
import {
  createRateLimitResponse,
  rateLimiters,
  withRateLimit,
} from "@/app/lib/rate-limit";
import { guardMutation } from "@/app/lib/request-guard";
import { after, NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  try {
    const guardResponse = guardMutation(request, { bodyRequired: true });
    if (guardResponse) {
      return guardResponse;
    }

    const { success, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.write
    );
    logger.apiRequest("POST", "/api/sessions/start", identifier);
    if (!success) {
      logger.warn("Rate limit exceeded", {
        endpoint: "/api/sessions/start",
        identifier,
      });
      return createRateLimitResponse(headers);
    }
    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        image: true,
        avatarId: true,
      },
    });
    if (!user) {
      throw new NotFoundError("User");
    }

    const body = await request.json();
    const validatedData = validateStrict<{ tag: string }>(body, {
      tag: {
        type: "string",
        required: true,
        min: 1,
        max: 100,
      },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const completedToday = await prisma.studySession.aggregate({
      where: {
        userId: user.id,
        createdAt: { gte: today },
      },
      _sum: { duration: true },
    });

    const completedSeconds = completedToday._sum.duration || 0;

    let activeSession: {
      id: string;
      startedAt: Date;
      tag: string;
    } | null = null;

    try {
      activeSession = await prisma.activeSession.create({
        data: { userId: user.id, tag: validatedData.tag },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        const existingSession = await prisma.activeSession.findUnique({
          where: { userId: user.id },
        });

        logger.apiResponse(
          "POST",
          "/api/sessions/start",
          409,
          Date.now() - startTime
        );

        return NextResponse.json(
          {
            error: "Session already active",
            code: "SESSION_ACTIVE",
            activeSession: existingSession
              ? {
                  id: existingSession.id,
                  startedAt: existingSession.startedAt.toISOString(),
                  tag: existingSession.tag,
                  isPaused: existingSession.isPaused,
                  pausedAt: existingSession.pausedAt?.toISOString() ?? null,
                }
              : null,
          },
          { status: 409, headers }
        );
      }

      throw error;
    }

    if (!activeSession) {
      throw new Error("Active session was not created");
    }

    await cache.del(cacheKeys.activeSession(session.user.id));

    const memberships = await prisma.roomMember.findMany({
      where: { userId: user.id },
      select: { room: { select: { code: true } } },
    });

    const startedAt = activeSession.startedAt.toISOString();

    const roomEvents = memberships.map((member) => ({
      channel: roomChannel(member.room.code),
      name: "session-started",
      data: {
        userId: user.id,
        userName: user.name,
        userImage: user.image,
        avatarId: user.avatarId,
        tag: validatedData.tag,
        startedAt,
        completedToday: completedSeconds,
      },
    }));

    await Promise.all(
      memberships.map((member) =>
        cache.del(cacheKeys.roomActive(member.room.code))
      )
    );

    after(async () => {
      try {
        await triggerRoomEvents(roomEvents);
      } catch (error) {
        logger.error(
          "Pusher room fan-out failed",
          error instanceof Error ? error : new Error(String(error)),
          { endpoint: "/api/sessions/start" }
        );
      }
    });

    const duration = Date.now() - startTime;
    logger.apiResponse("POST", "/api/sessions/start", 200, duration);

    return NextResponse.json(
      {
        success: true,
        activeSession: {
          id: activeSession.id,
          startedAt: activeSession.startedAt.toISOString(),
          tag: activeSession.tag,
        },
      },
      { headers }
    );
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "POST",
      path: "/api/sessions/start",
      startTime,
    });
  }
}
