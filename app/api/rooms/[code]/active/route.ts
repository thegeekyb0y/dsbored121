import { getRequestSession } from "@/app/lib/request-session";
import { handleRouteError } from "@/app/lib/api-error";
import { cache, cacheKeys } from "@/app/lib/cache";
import { UnauthorizedError } from "@/app/lib/errors";
import { logger } from "@/app/lib/logger";
import prisma from "@/app/lib/prisma";
import { requireRoomMember } from "@/app/lib/room-access";
import {
  createRateLimitResponse,
  rateLimiters,
  withRateLimit,
} from "@/app/lib/rate-limit";
import { isActiveSessionFresh } from "@/app/lib/session-presence";
import { resolveTimeZone, zonedDayBounds } from "@/app/lib/tz";
import { NextRequest, NextResponse } from "next/server";

type CachedActiveSession = {
  id: string;
  userId: string;
  startedAt: string;
  tag: string;
  isPaused: boolean;
  pausedAt: string | null;
};

function toCachedActiveSession(row: {
  id: string;
  userId: string;
  startedAt: Date;
  tag: string;
  isPaused: boolean;
  pausedAt: Date | null;
}): CachedActiveSession {
  return {
    id: row.id,
    userId: row.userId,
    startedAt: row.startedAt.toISOString(),
    tag: row.tag,
    isPaused: row.isPaused,
    pausedAt: row.pausedAt ? row.pausedAt.toISOString() : null,
  };
}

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

    const tz = resolveTimeZone(request.nextUrl.searchParams.get("tz"));
    const now = new Date();
    const { start: todayStart, end: todayEnd } = zonedDayBounds(tz, now);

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

    // Cache only the timezone-independent live rows. Daily totals depend on the
    // requester's zone and are always computed for this request.
    const cacheKey = cacheKeys.roomActive(access.roomCode);
    const cached = await cache.get<CachedActiveSession[]>(cacheKey);

    let activeSessions: CachedActiveSession[];
    let cacheStatus: "HIT" | "MISS";

    if (cached) {
      activeSessions = cached.filter((activeSession) =>
        isActiveSessionFresh(activeSession.startedAt, now)
      );
      cacheStatus = "HIT";
    } else {
      const rows = await prisma.activeSession.findMany({
        where: { userId: { in: userIds } },
        select: {
          id: true,
          userId: true,
          startedAt: true,
          tag: true,
          isPaused: true,
          pausedAt: true,
        },
      });

      activeSessions = rows
        .filter((activeSession) =>
          isActiveSessionFresh(activeSession.startedAt, now)
        )
        .map(toCachedActiveSession);
      await cache.set(cacheKey, activeSessions, 10);
      cacheStatus = "MISS";
    }

    const completedTodayByUser = await prisma.studySession.groupBy({
      by: ["userId"],
      where: {
        userId: { in: userIds },
        createdAt: { gte: todayStart, lt: todayEnd },
      },
      _sum: { duration: true },
    });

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

    const elapsed = Date.now() - startTime;
    logger.apiResponse("GET", "/api/rooms/[redacted]/active", 200, elapsed);

    return NextResponse.json(result, {
      headers: { ...responseHeaders, "X-Cache": cacheStatus },
    });
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "GET",
      path: "/api/rooms/[redacted]/active",
      startTime,
    });
  }
}
