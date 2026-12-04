import { NextRequest, NextResponse } from "next/server";

import { handleRouteError } from "@/app/lib/api-error";
import { cache, cacheKeys, getUserStatsVersion } from "@/app/lib/cache";
import { UnauthorizedError } from "@/app/lib/errors";
import { logger } from "@/app/lib/logger";
import {
  createRateLimitResponse,
  rateLimiters,
  withRateLimit,
} from "@/app/lib/rate-limit";
import { getRequestSession } from "@/app/lib/request-session";
import type { StatsPagePayload } from "@/app/lib/stats";
import { getStats } from "@/app/lib/stats-server";
import {
  isStatsRange,
  normalizeAnchor,
  type StatsRange,
} from "@/app/lib/stats-range";

const STATS_CACHE_TTL_SECONDS = 120;

function validTimeZone(value: string | null): string {
  const timeZone = value || "UTC";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone }).format(new Date());
    return timeZone;
  } catch {
    return "UTC";
  }
}

export async function GET(request: NextRequest) {
  const startedAt = Date.now();

  try {
    const { success, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.read
    );
    logger.apiRequest("GET", "/api/stats", identifier);

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const params = request.nextUrl.searchParams;
    const rawRange = params.get("range");
    const range: StatsRange = isStatsRange(rawRange) ? rawRange : "month";
    const anchor = normalizeAnchor(range, params.get("date"));
    const timeZone = validTimeZone(params.get("tz"));
    const rawThreshold = Number(params.get("threshold"));
    const thresholdHours = Number.isFinite(rawThreshold)
      ? Math.min(4, Math.max(1, Math.round(rawThreshold)))
      : 1;

    const userId = session.user.id;
    const version = await getUserStatsVersion(userId);
    const cacheKey = cacheKeys.statsPage(
      userId,
      version,
      range,
      anchor,
      timeZone,
      thresholdHours
    );
    const responseHeaders = {
      ...headers,
      "Cache-Control": "private, no-store",
      Vary: "Cookie",
    };

    const cached = await cache.get<StatsPagePayload>(cacheKey);
    if (cached) {
      const elapsed = Date.now() - startedAt;
      logger.apiResponse("GET", "/api/stats", 200, elapsed);
      return NextResponse.json(cached, { headers: responseHeaders });
    }

    const data = await getStats({
      userId,
      range,
      anchor,
      tz: timeZone,
      thresholdHours,
    });

    await cache.set(cacheKey, data, STATS_CACHE_TTL_SECONDS);

    const elapsed = Date.now() - startedAt;
    logger.apiResponse("GET", "/api/stats", 200, elapsed);

    return NextResponse.json(data, { headers: responseHeaders });
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "GET",
      path: "/api/stats",
      startTime: startedAt,
    });
  }
}
