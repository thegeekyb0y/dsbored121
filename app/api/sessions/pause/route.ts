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
    logger.apiRequest("POST", "/api/sessions/pause", identifier);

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

    if (activeSession.isPaused) {
      return NextResponse.json(
        { message: "Session is already paused" },
        { status: 200, headers }
      );
    }

    const updatedSession = await prisma.activeSession.update({
      where: { userId: user.id },
      data: {
        isPaused: true,
        pausedAt: now,
      },
    });

    await cache.del(cacheKeys.activeSession(session.user.id));

    const memberships = await prisma.roomMember.findMany({
      where: {
        userId: user.id,
      },
      select: { room: { select: { code: true } } },
    });

    await Promise.all([
      triggerRoomEvents(
        memberships.map((member) => ({
          channel: roomChannel(member.room.code),
          name: "session-paused",
          data: {
            userId: user.id,
            userName: user.name,
            pausedAt: updatedSession.pausedAt,
          },
        }))
      ),
      ...memberships.map((member) =>
        cache.del(cacheKeys.roomActive(member.room.code))
      ),
    ]);

    const elapsed = Date.now() - startTime;
    logger.apiResponse("POST", "/api/sessions/pause", 200, elapsed);

    return NextResponse.json(
      { message: "Session paused successfully", pausedAt: now },
      { headers }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
