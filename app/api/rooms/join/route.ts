import { getRequestSession } from "@/app/lib/request-session";
import { cache, cacheKeys } from "@/app/lib/cache";
import { handleRouteError } from "@/app/lib/api-error";
import {
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
  validateStrict,
} from "@/app/lib/errors";
import { logger } from "@/app/lib/logger";
import prisma from "@/app/lib/prisma";
import { triggerRoomEvents } from "@/app/lib/pusher-fanout";
import { roomChannel } from "@/app/lib/pusher-channels";
import {
  createRateLimitResponse,
  createUnavailableResponse,
  getClientIp,
  rateLimiters,
  withRateLimit,
} from "@/app/lib/rate-limit";
import { guardMutation } from "@/app/lib/request-guard";
import { ROOM_CODE_PATTERN, normalizeRoomCode } from "@/app/lib/room-code";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const guardResponse = guardMutation(request, { bodyRequired: true });
    if (guardResponse) {
      return guardResponse;
    }

    const ipOutcome = await withRateLimit(request, rateLimiters.joinIp, {
      failClosed: true,
      identifier: `ip:${getClientIp(request)}`,
    });
    logger.apiRequest("POST", "/api/rooms/join", ipOutcome.identifier);

    if (ipOutcome.unavailable) {
      return createUnavailableResponse(ipOutcome.headers);
    }
    if (!ipOutcome.success) {
      return createRateLimitResponse(ipOutcome.headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const userOutcome = await withRateLimit(request, rateLimiters.joinUser, {
      failClosed: true,
      identifier: `user:${session.user.id}`,
    });
    if (userOutcome.unavailable) {
      return createUnavailableResponse(userOutcome.headers);
    }
    if (!userOutcome.success) {
      return createRateLimitResponse(userOutcome.headers);
    }
    const headers = userOutcome.headers;

    const body = await request.json();
    const parsed = validateStrict<{ roomCode: string }>(body, {
      roomCode: { type: "string", required: true, min: 1, max: 12 },
    });

    const roomCode = normalizeRoomCode(parsed.roomCode);
    if (!ROOM_CODE_PATTERN.test(roomCode)) {
      throw new ValidationError("Invalid room code");
    }

    const room = await prisma.room.findUnique({
      where: { code: roomCode },
    });

    if (!room) {
      throw new NotFoundError("Room");
    }

    const existingMember = await prisma.roomMember.findUnique({
      where: {
        roomId_userId: {
          roomId: room.id,
          userId: session.user.id,
        },
      },
    });

    if (existingMember) {
      return NextResponse.json(
        {
          error: "Already a member",
          roomCode,
        },
        { status: 200, headers }
      );
    }

    const memberCount = await prisma.roomMember.count({
      where: { roomId: room.id },
    });
    if (memberCount >= 50) {
      throw new ForbiddenError(
        "This room is full. Rooms are limited to 50 members."
      );
    }

    const member = await prisma.roomMember.create({
      data: {
        roomId: room.id,
        userId: session.user.id,
      },
      select: {
        id: true,
        joinedAt: true,
        user: {
          select: { id: true, name: true, image: true, avatarId: true },
        },
      },
    });

    await Promise.all([
      cache.del(cacheKeys.userRooms(session.user.id)),
      cache.del(cacheKeys.roomData(roomCode)),
      cache.del(cacheKeys.roomActive(roomCode)),
      cache.del(cacheKeys.roomLookup(roomCode, session.user.id)),
      triggerRoomEvents([
        {
          channel: roomChannel(roomCode),
          name: "member-joined",
          data: { member },
        },
      ]),
    ]);

    const elapsed = Date.now() - startTime;
    logger.apiResponse("POST", "/api/rooms/join", 200, elapsed);

    return NextResponse.json(
      {
        message: "Joined room successfully",
        roomCode,
      },
      { headers }
    );
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "POST",
      path: "/api/rooms/join",
      startTime,
    });
  }
}
