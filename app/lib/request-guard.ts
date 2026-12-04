import { NextResponse, type NextRequest } from "next/server";

import { getRequestId } from "./request-id";

export type MutationGuardFailure = {
  ok: false;
  status: 403 | 415;
  code: "CROSS_SITE_REQUEST" | "INVALID_ORIGIN" | "UNSUPPORTED_MEDIA_TYPE";
  error: string;
};

export type MutationGuardResult = { ok: true } | MutationGuardFailure;

export type MutationGuardCheck = {
  headers: Headers;
  url: string;
  method?: string;
  bodyRequired?: boolean;
  allowBeacon?: boolean;
};

function fail(
  status: MutationGuardFailure["status"],
  code: MutationGuardFailure["code"],
  error: string
): MutationGuardFailure {
  return { ok: false, status, code, error };
}

function hostOf(value: string): string | null {
  try {
    const url = new URL(value);
    return url.host ? url.host.toLowerCase() : null;
  } catch {
    return null;
  }
}

function configuredAppHosts(): Set<string> {
  const hosts = new Set<string>();
  for (const value of [
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.NEXTAUTH_URL,
  ]) {
    if (!value) {
      continue;
    }
    try {
      const url = new URL(value);
      if (url.host) {
        hosts.add(url.host.toLowerCase());
      }
    } catch {
      // Ignore malformed configuration; the request URL is authoritative.
    }
  }
  return hosts;
}

function isAllowedOrigin(origin: string, requestUrl: string): boolean {
  if (origin.trim().toLowerCase() === "null") {
    return false;
  }

  const originHost = hostOf(origin);
  if (!originHost) {
    return false;
  }

  const requestHost = hostOf(requestUrl);
  if (requestHost && originHost === requestHost) {
    return true;
  }

  return configuredAppHosts().has(originHost);
}

function mediaTypeOf(contentType: string): string {
  const separator = contentType.indexOf(";");
  const mediaType =
    separator === -1 ? contentType : contentType.slice(0, separator);
  return mediaType.trim().toLowerCase();
}

function isJsonMediaType(mediaType: string): boolean {
  return (
    mediaType === "application/json" ||
    /^application\/[a-z0-9!#$&^_.+-]+\+json$/.test(mediaType)
  );
}

export function checkMutationRequest(
  input: MutationGuardCheck
): MutationGuardResult {
  const fetchSite = input.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite.trim().toLowerCase() === "cross-site") {
    return fail(
      403,
      "CROSS_SITE_REQUEST",
      "Cross-site requests are not allowed"
    );
  }

  const origin = input.headers.get("origin");
  if (origin !== null && !isAllowedOrigin(origin, input.url)) {
    return fail(403, "INVALID_ORIGIN", "Request origin is not allowed");
  }

  if (!input.bodyRequired) {
    return { ok: true };
  }

  const contentType = input.headers.get("content-type");
  const mediaType = contentType === null ? "" : mediaTypeOf(contentType);

  if (!mediaType) {
    if (input.allowBeacon) {
      return { ok: true };
    }
    return fail(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      "Content-Type must be application/json"
    );
  }

  if (
    isJsonMediaType(mediaType) ||
    (input.allowBeacon && mediaType === "text/plain")
  ) {
    return { ok: true };
  }

  return fail(
    415,
    "UNSUPPORTED_MEDIA_TYPE",
    "Content-Type must be application/json"
  );
}

export function guardMutation(
  request: NextRequest,
  options?: { bodyRequired?: boolean; allowBeacon?: boolean }
): NextResponse | null {
  const result = checkMutationRequest({
    headers: request.headers,
    url: request.url,
    method: request.method,
    bodyRequired: options?.bodyRequired ?? false,
    allowBeacon: options?.allowBeacon ?? false,
  });

  if (result.ok) {
    return null;
  }

  return NextResponse.json(
    { error: result.error, code: result.code },
    {
      status: result.status,
      headers: {
        "Cache-Control": "private, no-store",
        "X-Request-Id": getRequestId(request),
      },
    }
  );
}
