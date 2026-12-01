import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

import { authOptions } from "@/app/lib/auth";
import {
  handleApiError,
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

    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      throw new UnauthorizedError();
    }

    const code = normalizeRoomCode(
      request.nextUrl.searchParams.get("code") ?? ""
    );
    if (!ROOM_CODE_PATTERN.test(code)) {
      throw new ValidationError("Enter a valid room code");
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });
    if (!user) {
      throw new NotFoundError("User");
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

    const elapsed = Date.now() - startTime;
    logger.apiResponse("GET", "/api/rooms/lookup", 200, elapsed);

    return NextResponse.json(
      {
        room: {
          code: room.code,
          name: room.name,
          hostName: host?.user.name ?? null,
          hostAvatarId: host?.user.avatarId ?? null,
          memberCount: room.members.length,
          studyingNow,
          alreadyMember: memberIds.includes(user.id),
          members: room.members.slice(0, 5).map((member) => ({
            name: member.user.name,
            image: member.user.image,
            avatarId: member.user.avatarId,
          })),
        },
      },
      { headers }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
