import { getRequestSession } from "@/app/lib/request-session";
import { handleRouteError } from "@/app/lib/api-error";
import { cache, cacheKeys } from "@/app/lib/cache";
import { UnauthorizedError } from "@/app/lib/errors";
import { logger } from "@/app/lib/logger";
import prisma from "@/app/lib/prisma";
import {
  createRateLimitResponse,
  rateLimiters,
  withRateLimit,
} from "@/app/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    const { success, headers } = await withRateLimit(
      request,
      rateLimiters.read
    );
    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const key = cacheKeys.userRooms(session.user.id);
    const cached = await cache.get(key);

    if (cached) {
      const elapsed = Date.now() - startTime;
      logger.apiResponse("GET", "/api/rooms/my-rooms", 200, elapsed);
      return NextResponse.json(
        { rooms: cached },
        { headers: { ...headers, "X-Cache": "HIT" } }
      );
    }

    const roomsJoined = await prisma.roomMember.findMany({
      where: { userId: session.user.id },
      include: {
        room: {
          include: {
            _count: {
              select: { members: true },
            },
          },
        },
      },
    });

    const rooms = roomsJoined.map((member) => ({
      code: member.room.code,
      name: member.room.name,
      memberCount: member.room._count.members,
      isHost: member.room.hostId === session.user.id,
      joinedAt: member.joinedAt,
    }));

    await cache.set(key, rooms, 120);

    const elapsed = Date.now() - startTime;
    logger.apiResponse("GET", "/api/rooms/my-rooms", 200, elapsed);

    return NextResponse.json(
      { rooms },
      { headers: { ...headers, "X-Cache": "MISS" } }
    );
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "GET",
      path: "/api/rooms/my-rooms",
      startTime,
    });
  }
}
