import { getRequestSession } from "@/app/lib/request-session";
import { cache, cacheKeys } from "@/app/lib/cache";
import { handleRouteError } from "@/app/lib/api-error";
import {
  NotFoundError,
  UnauthorizedError,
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
    const guardResponse = guardMutation(request);
    if (guardResponse) {
      return guardResponse;
    }

    const { success, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.write
    );
    logger.apiRequest("POST", "/api/sessions/resume", identifier);

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const now = new Date();
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, name: true },
    });

    if (!user) {
      throw new NotFoundError("User");
    }

    const activeSession = await prisma.activeSession.findUnique({
      where: {
        userId: user.id,
      },
    });
    if (!activeSession) {
      throw new NotFoundError("Active Session");
    }

    if (!activeSession.isPaused || !activeSession.pausedAt) {
      return NextResponse.json(
        {
          message: "Session is already running",
          newStartedAt: activeSession.startedAt,
          pausedDurationMs: 0,
        },
        { status: 200, headers }
      );
    }

    const pausedDurationMs = now.getTime() - activeSession.pausedAt.getTime();

    const newStartedAtMs = activeSession.startedAt.getTime() + pausedDurationMs;
    const newStartedAt = new Date(newStartedAtMs);

    const resumeResult = await prisma.activeSession.updateMany({
      where: {
        userId: user.id,
        isPaused: true,
      },
      data: {
        isPaused: false,
        startedAt: newStartedAt,
        pausedAt: null,
      },
    });

    if (resumeResult.count === 0) {
      const currentSession = await prisma.activeSession.findUnique({
        where: { userId: user.id },
      });

      if (!currentSession) {
        throw new NotFoundError("Active Session");
      }

      return NextResponse.json(
        {
          message: "Session is already running",
          newStartedAt: currentSession.startedAt,
          pausedDurationMs: 0,
        },
        { status: 200, headers }
      );
    }

    await cache.del(cacheKeys.activeSession(session.user.id));

    const memberships = await prisma.roomMember.findMany({
      where: {
        userId: user.id,
      },
      select: { room: { select: { code: true } } },
    });

    const roomEvents = memberships.map((member) => ({
      channel: roomChannel(member.room.code),
      name: "session-resumed",
      data: {
        userId: user.id,
        userName: user.name,
        newStartedAt: newStartedAt,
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
          { endpoint: "/api/sessions/resume" }
        );
      }
    });

    const elapsed = Date.now() - startTime;
    logger.apiResponse("POST", "/api/sessions/resume", 200, elapsed);

    return NextResponse.json(
      {
        message: "Session resumed successfully",
        newStartedAt: newStartedAt,
        pausedDurationMs: pausedDurationMs,
      },
      { headers }
    );
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "POST",
      path: "/api/sessions/resume",
      startTime,
    });
  }
}
