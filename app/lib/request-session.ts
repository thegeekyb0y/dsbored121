import { getServerSession, type Session } from "next-auth";
import type { NextRequest } from "next/server";

import { authOptions } from "@/app/lib/auth";

/**
 * Request-scoped session lookup.
 *
 * `withRateLimit` needs the caller identity and the route needs the session;
 * resolving both through this WeakMap means the database-backed session is
 * read once per request instead of twice.
 */
const pending = new WeakMap<NextRequest, Promise<Session | null>>();

export function getRequestSession(request: NextRequest): Promise<Session | null> {
  let session = pending.get(request);
  if (!session) {
    session = getServerSession(authOptions);
    pending.set(request, session);
  }
  return session;
}
