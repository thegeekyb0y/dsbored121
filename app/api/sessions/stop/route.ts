import { getRequestSession } from "@/app/lib/request-session";
import { cache, cacheKeys } from "@/app/lib/cache";
import {
  handleApiError,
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
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const { success, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.write
    );
    logger.apiRequest("POST", "/api/sessions/stop", identifier);

    if (!success) {
      logger.warn("Rate Limit Exceeded", {
        endpoint: "/api/sessions/stop",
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
      select: { id: true, name: true, image: true },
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

    const duration =
      activeSession.isPaused && activeSession.pausedAt
        ? Math.max(
            0,
            Math.floor(
              (activeSession.pausedAt.getTime() -
                activeSession.startedAt.getTime()) /
                1000
            )
          )
        : Math.floor(
            (Date.now() - activeSession.startedAt.getTime()) / 1000
          );

    const result = await prisma.$transaction(async (tx) => {
      await tx.activeSession.delete({
        where: { id: activeSession.id },
      });
      return await tx.studySession.create({
        data: {
          userId: user.id,
          duration: duration,
          tag: activeSession.tag,
        },
      });
    });

    const memberships = await prisma.roomMember.findMany({
      where: {
        userId: user.id,
      },
      select: { room: { select: { code: true } } },
    });

    await Promise.all([
      cache.del(cacheKeys.activeSession(session.user.id)),
      cache.del(cacheKeys.userStats(user.id)),
      triggerRoomEvents(
        memberships.map((member) => ({
          channel: roomChannel(member.room.code),
          name: "session-stopped",
          data: {
            userId: user.id,
            userName: user.name,
            duration: duration,
            tag: activeSession.tag,
          },
        }))
      ),
      ...memberships.map((member) =>
        cache.del(cacheKeys.roomActive(member.room.code))
      ),
    ]);

    const elapsed = Date.now() - startTime;
    logger.apiResponse("POST", "/api/sessions/stop", 200, elapsed);

    return NextResponse.json(
      {
        success: true,
        studySession: result,
        duration: duration,
      },
      { headers }
    );
  } catch (error) {
    const elapsed = Date.now() - startTime;
    logger.apiResponse("POST", "/api/sessions/stop", 500, elapsed);
    return handleApiError(error);
  }
}
