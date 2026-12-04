import { getServerSession, type Session } from "next-auth";
import type { NextRequest } from "next/server";

import { authOptions } from "@/app/lib/auth";

/**
 * Session lookups are database-backed (NextAuth + Prisma adapter), so every
 * authenticated request used to spend two queries on the session. Two layers
 * of reuse:
 *
 * 1. Per request: `withRateLimit` and the route share one result.
 * 2. Per session token, for a few seconds: a dashboard load fans out six
 *    requests, and they all resolve the same session. The short TTL keeps
 *    sign-out and revocation honest while removing almost all of that cost.
 */
const TOKEN_TTL_MS = 5_000;
const NEGATIVE_TOKEN_TTL_MS = 10_000;
const MAX_ENTRIES = 500;

// NextAuth database tokens are UUIDs; local fixtures use "iso-...-session".
// Reject anything outside a conservative shape before it reaches the database.
const TOKEN_MIN_LENGTH = 12;
const TOKEN_MAX_LENGTH = 512;
const TOKEN_PATTERN = /^[A-Za-z0-9._~-]+$/;

const pending = new WeakMap<NextRequest, Promise<Session | null>>();
const byToken = new Map<string, { session: Session; expiresAt: number }>();
const invalidTokens = new Map<string, number>();

function isWellFormedToken(token: string): boolean {
  return (
    token.length >= TOKEN_MIN_LENGTH &&
    token.length <= TOKEN_MAX_LENGTH &&
    TOKEN_PATTERN.test(token)
  );
}

function isKnownInvalid(token: string): boolean {
  const expiresAt = invalidTokens.get(token);
  if (expiresAt === undefined) return false;
  if (expiresAt > Date.now()) return true;
  invalidTokens.delete(token);
  return false;
}

function rememberInvalidToken(token: string): void {
  if (invalidTokens.size >= MAX_ENTRIES) invalidTokens.clear();
  invalidTokens.set(token, Date.now() + NEGATIVE_TOKEN_TTL_MS);
}

function sessionToken(request: NextRequest): string | null {
  return (
    request.cookies.get("__Secure-next-auth.session-token")?.value ??
    request.cookies.get("next-auth.session-token")?.value ??
    null
  );
}

export function getRequestSession(request: NextRequest): Promise<Session | null> {
  const existing = pending.get(request);
  if (existing) return existing;

  const token = sessionToken(request);

  if (token) {
    if (!isWellFormedToken(token) || isKnownInvalid(token)) {
      const resolved = Promise.resolve(null);
      pending.set(request, resolved);
      return resolved;
    }

    const cached = byToken.get(token);
    if (cached) {
      if (cached.expiresAt > Date.now()) {
        const resolved = Promise.resolve(cached.session);
        pending.set(request, resolved);
        return resolved;
      }
      byToken.delete(token);
    }
  }

  const session = getServerSession(authOptions).then((value) => {
    if (value && token) {
      if (byToken.size >= MAX_ENTRIES) byToken.clear();
      byToken.set(token, { session: value, expiresAt: Date.now() + TOKEN_TTL_MS });
    } else if (!value && token) {
      // Only cache a resolved invalid token; thrown/transient errors skip this
      // branch and are never cached.
      rememberInvalidToken(token);
    }
    return value;
  });

  pending.set(request, session);
  return session;
}
