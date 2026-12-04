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
        code: true,
        name: true,
        hostId: true,
        members: {
          select: {
            userId: true,
            user: {
              select: { id: true, name: true, image: true, avatarId: true },
            },
          },
        },
      },
    });

    if (!room) {
      throw new NotFoundError("Room");
    }

    const memberIds = room.members.map((member) => member.userId);
    const studyingNow =
      memberIds.length > 0
        ? await prisma.activeSession.count({
            where: { userId: { in: memberIds }, isPaused: false },
          })
        : 0;

    const host = room.members.find((member) => member.userId === room.hostId);

    const preview = {
      code: room.code,
      name: room.name,
      hostName: host?.user.name ?? null,
      hostAvatarId: host?.user.avatarId ?? null,
      memberCount: room.members.length,
      studyingNow,
      alreadyMember: memberIds.includes(session.user.id),
      members: room.members.slice(0, 5).map((member) => ({
        name: member.user.name,
        image: member.user.image,
        avatarId: member.user.avatarId,
      })),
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
