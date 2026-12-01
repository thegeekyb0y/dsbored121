import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

import { authOptions } from "@/app/lib/auth";
import {
  handleApiError,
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

const MAX_DAYS = 31;
const DEFAULT_DAYS = 7;

/**
 * Sessions for the calendar. `StudySession` stores the stop time in
 * `createdAt` and the wall-clock length in `duration`, so a block runs from
 * (createdAt - duration) to createdAt.
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    const { success, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.read
    );
    logger.apiRequest("GET", "/api/sessions/day", identifier);

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      throw new UnauthorizedError();
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });
    if (!user) {
      throw new NotFoundError("User");
    }

    const raw = request.nextUrl.searchParams.get("days");
    const requested = raw === null ? NaN : Number(raw);
    const days = Number.isFinite(requested)
      ? Math.min(MAX_DAYS, Math.max(1, Math.floor(requested)))
      : DEFAULT_DAYS;

    const from = new Date();
    from.setHours(0, 0, 0, 0);
    from.setDate(from.getDate() - (days - 1));

    const sessions = await prisma.studySession.findMany({
      where: { userId: user.id, createdAt: { gte: from } },
      select: { id: true, tag: true, duration: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    });

    const payload = sessions.map((item) => ({
      id: item.id,
      tag: item.tag,
      start: new Date(item.createdAt.getTime() - item.duration * 1000).toISOString(),
      end: item.createdAt.toISOString(),
      seconds: item.duration,
    }));

    // A running session is not a StudySession yet; surface it so the calendar
    // can draw the live block.
    const activeSession = await prisma.activeSession.findUnique({
      where: { userId: user.id },
      select: { tag: true, startedAt: true, isPaused: true },
    });

    const elapsed = Date.now() - startTime;
    logger.apiResponse("GET", "/api/sessions/day", 200, elapsed);

    return NextResponse.json(
      {
        sessions: payload,
        active: activeSession
          ? {
              tag: activeSession.tag,
              startedAt: activeSession.startedAt.toISOString(),
              isPaused: activeSession.isPaused,
            }
          : null,
      },
      { headers }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
