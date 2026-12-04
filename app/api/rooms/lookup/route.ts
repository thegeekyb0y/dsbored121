import { getRequestSession } from "@/app/lib/request-session";
import { NextRequest, NextResponse } from "next/server";

import { handleRouteError } from "@/app/lib/api-error";
import { cache, cacheKeys } from "@/app/lib/cache";
import {
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "@/app/lib/errors";
import { logger } from "@/app/lib/logger";
import prisma from "@/app/lib/prisma";
import {
  createRateLimitResponse,
  rateLimiters,
  withRateLimit,
} from "@/app/lib/rate-limit";
import { ROOM_CODE_PATTERN, normalizeRoomCode } from "@/app/lib/room-code";
import { ACTIVE_SESSION_MAX_AGE_MS } from "@/app/lib/session-presence";

/**
 * Read-only room preview for the join dialog. Unlike /api/rooms/[code] this
 * does not require membership, so a code can be checked before joining.
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    const { success, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.read
    );
    logger.apiRequest("GET", "/api/rooms/lookup", identifier);

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const code = normalizeRoomCode(
      request.nextUrl.searchParams.get("code") ?? ""
    );
    if (!ROOM_CODE_PATTERN.test(code)) {
      throw new ValidationError("Enter a valid room code");
    }

    const cacheKey = cacheKeys.roomLookup(code, session.user.id);
    const cached = await cache.get(cacheKey);
    if (cached) {
      const elapsed = Date.now() - startTime;
      logger.apiResponse("GET", "/api/rooms/lookup", 200, elapsed);
      return NextResponse.json(
        { room: cached },
        { headers: { ...headers, "X-Cache": "HIT" } }
      );
    }

    const room = await prisma.room.findUnique({
      where: { code },
      select: {
        id: true,
        code: true,
        name: true,
        hostId: true,
        _count: { select: { members: true } },
      },
    });

    if (!room) {
      throw new NotFoundError("Room");
    }

    const activeCutoff = new Date(Date.now() - ACTIVE_SESSION_MAX_AGE_MS);

    const [host, membership, studyingNow] = await Promise.all([
      prisma.user.findUnique({
        where: { id: room.hostId },
        select: { name: true },
      }),
      prisma.roomMember.findUnique({
        where: {
          roomId_userId: { roomId: room.id, userId: session.user.id },
        },
        select: { userId: true },
      }),
      prisma.activeSession.count({
        where: {
          isPaused: false,
          startedAt: { gte: activeCutoff },
          user: { roomMemberships: { some: { roomId: room.id } } },
        },
      }),
    ]);

    const preview = {
      code: room.code,
      name: room.name,
      hostName: host?.name ?? null,
      memberCount: room._count.members,
      studyingNow,
      alreadyMember: membership !== null,
    };

    await cache.set(cacheKey, preview, 15);

    const elapsed = Date.now() - startTime;
    logger.apiResponse("GET", "/api/rooms/lookup", 200, elapsed);

    return NextResponse.json(
      { room: preview },
      { headers: { ...headers, "X-Cache": "MISS" } }
    );
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "GET",
      path: "/api/rooms/lookup",
      startTime,
    });
  }
}
