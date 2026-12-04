import { getRequestSession } from "@/app/lib/request-session";
import {
  bumpUserStatsVersion,
  cache,
  cacheKeys,
} from "@/app/lib/cache";
import { handleRouteError } from "@/app/lib/api-error";
import {
  NotFoundError,
  UnauthorizedError,
} from "@/app/lib/errors";
import { logger } from "@/app/lib/logger";
import prisma from "@/app/lib/prisma";
import { triggerRoomEvents } from "@/app/lib/pusher-fanout";
import { roomChannel } from "@/app/lib/pusher-channels";
import {
  createRateLimitResponse,
  rateLimiters,
  withRateLimit,
} from "@/app/lib/rate-limit";
import { guardMutation } from "@/app/lib/request-guard";
import { after, NextRequest, NextResponse } from "next/server";

type StoppedStudySession = {
  id: string;
  userId: string;
  roomId: string | null;
  duration: number;
  tag: string;
  createdAt: Date;
};

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const guardResponse = guardMutation(request, { allowBeacon: true });
    if (guardResponse) {
      return guardResponse;
    }

    const { success, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.write
    );
    logger.apiRequest("POST", "/api/sessions/stop", identifier);

    if (!success) {
      logger.warn("Rate Limit Exceeded", {
        endpoint: "/api/sessions/stop",
        identifier,
      });
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, name: true, image: true },
    });

    if (!user) {
      throw new NotFoundError("User");
    }

    // One statement: the active row is deleted and the study row is inserted
    // from that same snapshot, so concurrent starts/stops cannot interleave.
    const stoppedSessions = await prisma.$queryRaw<StoppedStudySession[]>`
      WITH deleted AS (
        DELETE FROM "ActiveSession"
        WHERE "userId" = ${user.id}
        RETURNING "userId", "startedAt", "pausedAt", "tag"
      ),
      inserted AS (
        INSERT INTO "StudySession" ("id", "userId", "duration", "tag")
        SELECT
          gen_random_uuid()::text,
          "userId",
          LEAST(
            GREATEST(
              EXTRACT(EPOCH FROM (COALESCE("pausedAt", now()) - "startedAt"))::int,
              0
            ),
            43200
          ),
          "tag"
        FROM deleted
        RETURNING "id", "userId", "roomId", "duration", "tag", "createdAt"
      )
      SELECT * FROM inserted
    `;

    const result = stoppedSessions[0];
    if (!result) {
      logger.apiResponse(
        "POST",
        "/api/sessions/stop",
        200,
        Date.now() - startTime
      );
      return NextResponse.json({ saved: false }, { headers });
    }

    const duration = result.duration;

    const memberships = await prisma.roomMember.findMany({
      where: {
        userId: user.id,
      },
      select: { room: { select: { code: true } } },
    });

    const roomEvents = memberships.map((member) => ({
      channel: roomChannel(member.room.code),
      name: "session-stopped",
      data: {
        userId: user.id,
        userName: user.name,
        duration: duration,
        tag: result.tag,
      },
    }));

    await Promise.all([
      cache.del(cacheKeys.activeSession(session.user.id)),
      cache.del(cacheKeys.userStats(user.id)),
      bumpUserStatsVersion(user.id),
      ...memberships.map((member) =>
        cache.del(cacheKeys.roomActive(member.room.code))
      ),
    ]);

    after(async () => {
      try {
        await triggerRoomEvents(roomEvents);
      } catch (error) {
        logger.error(
          "Pusher room fan-out failed",
          error instanceof Error ? error : new Error(String(error)),
          { endpoint: "/api/sessions/stop" }
        );
      }
    });

    const elapsed = Date.now() - startTime;
    logger.apiResponse("POST", "/api/sessions/stop", 200, elapsed);

    return NextResponse.json(
      {
        success: true,
        studySession: result,
        duration: duration,
      },
      { headers }
    );
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "POST",
      path: "/api/sessions/stop",
      startTime,
    });
  }
}
