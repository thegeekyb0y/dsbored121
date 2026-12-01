import prisma from "@/app/lib/prisma";
import { NotFoundError } from "@/app/lib/errors";

export type RoomAccess = {
  userId: string;
  roomId: string;
  roomCode: string;
};

/**
 * Verifies room membership before any room data is read. Non-members receive a
 * 404 so room existence is not confirmed.
 *
 * One query: the user is already known from the session, and the membership is
 * joined to the room by code.
 */
export async function requireRoomMember(
  userId: string,
  code: string
): Promise<RoomAccess> {
  const membership = await prisma.roomMember.findFirst({
    where: {
      userId,
      room: { code },
    },
    select: {
      userId: true,
      roomId: true,
      room: { select: { code: true } },
    },
  });

  if (!membership) {
    throw new NotFoundError("Room");
  }

  return {
    userId: membership.userId,
    roomId: membership.roomId,
    roomCode: membership.room.code,
  };
}
