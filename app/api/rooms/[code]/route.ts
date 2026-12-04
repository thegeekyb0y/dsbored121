import { getRequestSession } from "@/app/lib/request-session";
import { handleRouteError } from "@/app/lib/api-error";
import { cache, cacheKeys } from "@/app/lib/cache";
import {
  NotFoundError,
  UnauthorizedError,
} from "@/app/lib/errors";
import { logger } from "@/app/lib/logger";
import prisma from "@/app/lib/prisma";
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
      rateLimiters.read
    );
    logger.apiRequest("GET", "/api/rooms/[redacted]", identifier);

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const cacheKey = cacheKeys.roomData(code);
    const cached = await cache.get(cacheKey);

    if (cached) {
      const membership = await prisma.roomMember.findFirst({
        where: { userId: session.user.id, room: { code } },
        select: { id: true },
      });
      if (!membership) {
        throw new NotFoundError("Room");
      }

      const elapsed = Date.now() - startTime;
      logger.apiResponse("GET", "/api/rooms/[redacted]", 200, elapsed);
      return NextResponse.json(cached, {
        headers: { ...headers, "X-Cache": "HIT" },
      });
    }

    // One query: membership proof plus the room and its members.
    const room = await prisma.room.findFirst({
      where: {
        code,
        members: { some: { userId: session.user.id } },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                image: true,
                avatarId: true,
              },
            },
          },
        },
      },
    });

    if (!room) {
      throw new NotFoundError("Room");
    }

    const roomData = {
      room: {
        id: room.code,
        code: room.code,
        name: room.name,
        hostId: room.hostId,
        createdAt: room.createdAt,
      },
      members: room.members.map((member) => ({
        id: member.id,
        joinedAt: member.joinedAt,
        user: member.user,
      })),
    };

    await cache.set(cacheKey, roomData, 60);

    const elapsed = Date.now() - startTime;
    logger.apiResponse("GET", "/api/rooms/[redacted]", 200, elapsed);

    return NextResponse.json(roomData, {
      headers: { ...headers, "X-Cache": "MISS" },
    });
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "GET",
      path: "/api/rooms/[redacted]",
      startTime,
    });
  }
}
