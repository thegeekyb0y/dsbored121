import { getRequestSession } from "@/app/lib/request-session";
import { cache, cacheKeys } from "@/app/lib/cache";
import { handleApiError, UnauthorizedError } from "@/app/lib/errors";
import { logger } from "@/app/lib/logger";
import prisma from "@/app/lib/prisma";
import { requireRoomMember } from "@/app/lib/room-access";
import {
  createRateLimitResponse,
  rateLimiters,
  withRateLimit,
} from "@/app/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  props: { params: Promise<{ code: string }> }
) {
  const startTime = Date.now();

  try {
    const params = await props.params;
    const { code } = params;

    const { success, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.roomActive
    );
    logger.apiRequest("GET", "/api/rooms/[redacted]/active", identifier);

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    // Authorize before reading the room-wide cache: a warm entry must never
    // bypass the membership check.
    const access = await requireRoomMember(session.user.id, code);

    const responseHeaders = {
      ...headers,
      "Cache-Control": "private, no-store",
      Vary: "Cookie",
    };

    const cacheKey = cacheKeys.roomActive(access.roomCode);
    const cached = await cache.get(cacheKey);

    if (cached) {
      const elapsed = Date.now() - startTime;
      logger.apiResponse("GET", "/api/rooms/[redacted]/active", 200, elapsed);
      return NextResponse.json(cached, {
        headers: { ...responseHeaders, "X-Cache": "HIT" },
      });
    }

    // The membership query already authorized this room; reuse its id to load
    // the member list without a second code/membership lookup.
    const members = await prisma.roomMember.findMany({
      where: { roomId: access.roomId },
      select: { userId: true },
    });

    const userIds = members.map((member) => member.userId);

    if (userIds.length === 0) {
      return NextResponse.json(
        { activeSessions: [], studyDurationToday: {} },
        { headers: responseHeaders }
      );
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [completedTodayByUser, activeSessions] = await Promise.all([
      prisma.studySession.groupBy({
        by: ["userId"],
        where: {
          userId: { in: userIds },
          createdAt: { gte: today },
        },
        _sum: { duration: true },
      }),
      prisma.activeSession.findMany({
        where: { userId: { in: userIds } },
        select: {
          id: true,
          userId: true,
          startedAt: true,
          tag: true,
          isPaused: true,
          pausedAt: true,
        },
      }),
    ]);

    const studyDurationToday: Record<string, number> = {};
    completedTodayByUser.forEach((item) => {
      studyDurationToday[item.userId] = item._sum.duration || 0;
    });

    const activeSessionsWithCompleted = activeSessions.map((activeSession) => ({
      ...activeSession,
      completedToday: studyDurationToday[activeSession.userId] || 0,
    }));

    const result = {
      activeSessions: activeSessionsWithCompleted,
      studyDurationToday,
    };

    await cache.set(cacheKey, result, 10);

    const elapsed = Date.now() - startTime;
    logger.apiResponse("GET", "/api/rooms/[redacted]/active", 200, elapsed);

    return NextResponse.json(result, {
      headers: { ...responseHeaders, "X-Cache": "MISS" },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
