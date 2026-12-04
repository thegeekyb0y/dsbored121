import NextAuth from "next-auth";
import { authOptions } from "@/app/lib/auth";
import {
  createRateLimitResponse,
  createUnavailableResponse,
  getClientIp,
  rateLimiters,
  withRateLimit,
} from "@/app/lib/rate-limit";
import { NextRequest } from "next/server";

const handler = NextAuth(authOptions);

// Session polling is a GET. Limit by IP before NextAuth resolves the cookie,
// without consuming the sign-in POST budget below.
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ nextauth: string[] }> }
) {
  const outcome = await withRateLimit(request, rateLimiters.ipGuard, {
    identifier: `ip:${getClientIp(request)}`,
  });

  if (outcome.unavailable) {
    return createUnavailableResponse(outcome.headers);
  }
  if (!outcome.success) {
    return createRateLimitResponse(outcome.headers);
  }

  return handler(request, context);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ nextauth: string[] }> }
) {
  const outcome = await withRateLimit(request, rateLimiters.authIp, {
    failClosed: true,
    identifier: `ip:${getClientIp(request)}`,
  });

  if (outcome.unavailable) {
    return createUnavailableResponse(outcome.headers);
  }
  if (!outcome.success) {
    return createRateLimitResponse(outcome.headers);
  }

  return handler(request, context);
}
