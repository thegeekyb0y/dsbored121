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
    const { success, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.sessionActive
    );
    logger.apiRequest("GET", "/api/sessions/active", identifier);

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const cacheKey = cacheKeys.activeSession(session.user.id);
    const cachedSession = await cache.get(cacheKey);

    if (cachedSession) {
      const elapsed = Date.now() - startTime;
      logger.apiResponse("GET", "/api/sessions/active", 200, elapsed);
      return NextResponse.json(
        { activeSession: cachedSession },
        { headers: { ...headers, "X-Cache": "HIT" } }
      );
    }

    const activeSession = await prisma.activeSession.findUnique({
      where: { userId: session.user.id },
      select: {
        id: true,
        startedAt: true,
        tag: true,
        isPaused: true,
        pausedAt: true,
      },
    });

    if (activeSession) {
      await cache.set(cacheKey, activeSession, 30);
    }

    const elapsed = Date.now() - startTime;
    logger.apiResponse("GET", "/api/sessions/active", 200, elapsed);

    return NextResponse.json(
      { activeSession },
      { headers: { ...headers, "X-Cache": "MISS" } }
    );
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "GET",
      path: "/api/sessions/active",
      startTime,
    });
  }
}
