import { getRequestSession } from "@/app/lib/request-session";
import { handleRouteError } from "@/app/lib/api-error";
import { cache, cacheKeys } from "@/app/lib/cache";
import { UnauthorizedError, validateStrict } from "@/app/lib/errors";
import { logger } from "@/app/lib/logger";
import prisma from "@/app/lib/prisma";
import {
  createRateLimitResponse,
  createUnavailableResponse,
  rateLimiters,
  withRateLimit,
} from "@/app/lib/rate-limit";
import { guardMutation } from "@/app/lib/request-guard";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    const { success, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.read
    );
    logger.apiRequest("GET", "/api/user/profile", identifier);

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const responseHeaders = {
      ...headers,
      "Cache-Control": "private, no-store",
      Vary: "Cookie",
    };

    const cacheKey = cacheKeys.userProfileSelf(session.user.id);
    const cached = await cache.get(cacheKey);

    if (cached) {
      const elapsed = Date.now() - startTime;
      logger.apiResponse("GET", "/api/user/profile", 200, elapsed);
      return NextResponse.json(
        { user: cached },
        { headers: { ...responseHeaders, "X-Cache": "HIT" } }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        bio: true,
        status: true,
        avatarId: true,
      },
    });

    await cache.set(cacheKey, user, 300);

    const elapsed = Date.now() - startTime;
    logger.apiResponse("GET", "/api/user/profile", 200, elapsed);

    return NextResponse.json(
      { user },
      { headers: { ...responseHeaders, "X-Cache": "MISS" } }
    );
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "GET",
      path: "/api/user/profile",
      startTime,
    });
  }
}

export async function PATCH(request: NextRequest) {
  const startTime = Date.now();

  try {
    const guardResponse = guardMutation(request, { bodyRequired: true });
    if (guardResponse) {
      return guardResponse;
    }

    const { success, unavailable, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.write,
      { failClosed: true }
    );
    logger.apiRequest("PATCH", "/api/user/profile", identifier);

    if (unavailable) {
      return createUnavailableResponse(headers);
    }

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const body = await request.json();
    const validated = validateStrict<{
      name?: string;
      bio?: string;
      status?: string;
      avatarId?: string;
    }>(body, {
      name: { type: "string", required: false, min: 1, max: 100 },
      bio: { type: "string", required: false, max: 500 },
      status: { type: "string", required: false, max: 100 },
      avatarId: { type: "string", required: false, max: 50 },
    });

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...(validated.name !== undefined && { name: validated.name }),
        ...(validated.bio !== undefined && { bio: validated.bio }),
        ...(validated.status !== undefined && { status: validated.status }),
        ...(validated.avatarId !== undefined && {
          avatarId: validated.avatarId,
        }),
      },
      select: {
        name: true,
        bio: true,
        status: true,
        avatarId: true,
      },
    });

    await Promise.all([
      cache.del(cacheKeys.userProfileSelf(session.user.id)),
      cache.del(cacheKeys.userProfile(session.user.id)),
    ]);

    const elapsed = Date.now() - startTime;
    logger.apiResponse("PATCH", "/api/user/profile", 200, elapsed);

    return NextResponse.json(
      { success: true, user: updatedUser },
      {
        headers: {
          ...headers,
          "Cache-Control": "private, no-store",
          Vary: "Cookie",
        },
      }
    );
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "PATCH",
      path: "/api/user/profile",
      startTime,
    });
  }
}
