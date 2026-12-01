import { getRequestSession } from "@/app/lib/request-session";
import { cache, cacheKeys } from "@/app/lib/cache";
import {
  handleApiError,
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
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  try {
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

    const activeSession = await prisma.activeSession.upsert({
      where: { userId: user.id },
      create: { userId: user.id, tag: validatedData.tag },
      update: {
        startedAt: new Date(),
        tag: validatedData.tag,
        isPaused: false,
        pausedAt: null,
      },
    });

    await cache.del(cacheKeys.activeSession(session.user.id));

    const memberships = await prisma.roomMember.findMany({
      where: { userId: user.id },
      select: { room: { select: { code: true } } },
    });

    await Promise.all([
      triggerRoomEvents(
        memberships.map((member) => ({
          channel: roomChannel(member.room.code),
          name: "session-started",
          data: {
            userId: user.id,
            userName: user.name,
            userImage: user.image,
            avatarId: user.avatarId,
            tag: validatedData.tag,
            startedAt: activeSession.startedAt.toISOString(),
            completedToday: completedSeconds,
          },
        }))
      ),
      ...memberships.map((member) =>
        cache.del(cacheKeys.roomActive(member.room.code))
      ),
    ]);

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
    const duration = Date.now() - startTime;
    logger.apiResponse("POST", "/api/sessions/start", 500, duration);
    return handleApiError(error);
  }
}
