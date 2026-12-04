import { getRequestSession } from "@/app/lib/request-session";
import prisma from "@/app/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

import { handleRouteError } from "@/app/lib/api-error";
import { cache, cacheKeys } from "@/app/lib/cache";
import { logger } from "@/app/lib/logger";
import {
  createRateLimitResponse,
  createUnavailableResponse,
  rateLimiters,
  withRateLimit,
} from "@/app/lib/rate-limit";
import {
  ForbiddenError,
  UnauthorizedError,
  validateStrict,
} from "@/app/lib/errors";
import { guardMutation } from "@/app/lib/request-guard";
import { generateRoomCode } from "@/app/lib/room-code";

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const guardResponse = guardMutation(request, { bodyRequired: true });
    if (guardResponse) {
      return guardResponse;
    }

    const { success, unavailable, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.rooms,
      { failClosed: true }
    );
    logger.apiRequest("POST", "/api/rooms/create", identifier);

    if (unavailable) {
      return createUnavailableResponse(headers);
    }

    if (!success) {
      logger.warn("Rate limit exceeded", {
        endpoint: "/api/rooms/create",
        identifier,
      });
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const data = await request.json();
    const validatedData = validateStrict<{ roomName: string }>(data, {
      roomName: { type: "string", required: true, min: 1, max: 100 },
    });

    let roomCode = generateRoomCode();
    let existing = await prisma.room.findUnique({ where: { code: roomCode } });

    while (existing) {
      roomCode = generateRoomCode();
      existing = await prisma.room.findUnique({ where: { code: roomCode } });
    }

    const room = await prisma.$transaction(async (tx) => {
      const roomsHosted = await tx.room.count({
        where: { hostId: session.user.id },
      });
      if (roomsHosted >= 20) {
        throw new ForbiddenError(
          "Room limit reached. You can host up to 20 rooms."
        );
      }

      const newRoom = await tx.room.create({
        data: {
          code: roomCode,
          name: validatedData.roomName,
          hostId: session.user.id,
        },
      });

      await tx.roomMember.create({
        data: {
          roomId: newRoom.id,
          userId: session.user.id,
        },
      });

      return newRoom;
    });

    await cache.del(cacheKeys.userRooms(session.user.id));

    const elapsed = Date.now() - startTime;
    logger.apiResponse("POST", "/api/rooms/create", 200, elapsed);

    return NextResponse.json(
      {
        success: true,
        roomCode: room.code,
        roomId: room.id,
      },
      { headers }
    );
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "POST",
      path: "/api/rooms/create",
      startTime,
    });
  }
}
