import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatClock } from "../app/components/stats/format";
import { resolveTimeZone, zonedDayBounds } from "../app/lib/tz";
import { isActiveSessionFresh } from "../app/lib/session-presence";
import { checkMutationRequest } from "../app/lib/request-guard";

const HOUR_MS = 60 * 60 * 1000;

function assertRejected(
  result: ReturnType<typeof checkMutationRequest>,
  status: 403 | 415,
  code: "CROSS_SITE_REQUEST" | "INVALID_ORIGIN" | "UNSUPPORTED_MEDIA_TYPE",
): void {
  assert.equal(result.ok, false);
  if (result.ok) {
    assert.fail("expected the request to be rejected");
  }
  assert.equal(result.status, status);
  assert.equal(result.code, code);
  assert.equal(typeof result.error, "string");
  assert.ok(result.error.length > 0, "expected a non-empty error message");
}

describe("formatClock", () => {
  it("rounds 59.6 minutes up to 1:00 AM", () => {
    assert.equal(formatClock(59.6), "1:00 AM");
  });

  it("wraps 1439.6 minutes to 12:00 AM", () => {
    assert.equal(formatClock(1439.6), "12:00 AM");
  });

  it("formats 0 minutes as 12:00 AM", () => {
    assert.equal(formatClock(0), "12:00 AM");
  });

  it("formats 720 minutes as 12:00 PM", () => {
    assert.equal(formatClock(720), "12:00 PM");
  });
});

describe("zoned day boundaries", () => {
  const now = new Date("2026-12-04T18:45:00.000Z");

  it("resolves valid IANA zones and falls back to UTC for invalid zones", () => {
    assert.equal(resolveTimeZone("Asia/Kolkata"), "Asia/Kolkata");
    assert.equal(resolveTimeZone("Not/AZone"), "UTC");
  });

  it("computes the Asia/Kolkata day containing the instant", () => {
    const result = zonedDayBounds("Asia/Kolkata", now);

    assert.equal(result.dateKey, "2026-12-05");
    assert.equal(result.start.toISOString(), "2026-12-04T18:30:00.000Z");
    assert.equal(result.end.toISOString(), "2026-12-05T18:30:00.000Z");
  });

  it("computes the UTC day containing the instant", () => {
    const result = zonedDayBounds("UTC", now);

    assert.equal(result.dateKey, "2026-12-04");
    assert.equal(result.start.toISOString(), "2026-12-04T00:00:00.000Z");
    assert.equal(result.end.toISOString(), "2026-12-05T00:00:00.000Z");
  });

  it("treats an invalid zone as UTC", () => {
    const result = zonedDayBounds("Not/AZone", now);

    assert.equal(result.dateKey, "2026-12-04");
    assert.equal(result.start.toISOString(), "2026-12-04T00:00:00.000Z");
    assert.equal(result.end.toISOString(), "2026-12-05T00:00:00.000Z");
  });

  it("handles a 23-hour US spring-forward day", () => {
    const dstNow = new Date("2026-03-08T12:00:00.000Z");
    const result = zonedDayBounds("America/New_York", dstNow);

    assert.equal(result.dateKey, "2026-03-08");
    assert.equal(result.start.toISOString(), "2026-03-08T05:00:00.000Z");
    assert.equal(result.end.toISOString(), "2026-03-09T04:00:00.000Z");
  });
});

describe("checkMutationRequest", () => {
  const url = "https://app.test/api/sessions/start";

  it("allows a same-origin JSON mutation", () => {
    const result = checkMutationRequest({
      headers: new Headers({
        "sec-fetch-site": "same-origin",
        origin: "https://app.test",
        "content-type": "application/json",
      }),
      url,
      bodyRequired: true,
    });

    assert.deepEqual(result, { ok: true });
  });

  it("rejects cross-site requests with CROSS_SITE_REQUEST", () => {
    const result = checkMutationRequest({
      headers: new Headers({
        "sec-fetch-site": "cross-site",
        origin: "https://evil.test",
        "content-type": "application/json",
      }),
      url,
      bodyRequired: true,
    });

    assertRejected(result, 403, "CROSS_SITE_REQUEST");
  });

  it("rejects a mismatched Origin with INVALID_ORIGIN", () => {
    const result = checkMutationRequest({
      headers: new Headers({
        "sec-fetch-site": "same-origin",
        origin: "https://evil.test",
        "content-type": "application/json",
      }),
      url,
      bodyRequired: true,
    });

    assertRejected(result, 403, "INVALID_ORIGIN");
  });

  it("rejects a missing content-type when a body is required", () => {
    const result = checkMutationRequest({
      headers: new Headers({
        "sec-fetch-site": "same-origin",
        origin: "https://app.test",
      }),
      url,
      bodyRequired: true,
    });

    assertRejected(result, 415, "UNSUPPORTED_MEDIA_TYPE");
  });

  it("allows SendBeacon text/plain payloads when allowBeacon is set", () => {
    const result = checkMutationRequest({
      headers: new Headers({
        "sec-fetch-site": "same-origin",
        origin: "https://app.test",
        "content-type": "text/plain;charset=UTF-8",
      }),
      url,
      bodyRequired: true,
      allowBeacon: true,
    });

    assert.deepEqual(result, { ok: true });
  });

  it("does not enforce content-type when bodyRequired is false", () => {
    const result = checkMutationRequest({
      headers: new Headers({
        "sec-fetch-site": "same-origin",
        origin: "https://app.test",
      }),
      url,
      bodyRequired: false,
    });

    assert.deepEqual(result, { ok: true });
  });

  it("accepts application/*+json when a body is required", () => {
    const result = checkMutationRequest({
      headers: new Headers({
        "sec-fetch-site": "same-origin",
        origin: "https://app.test",
        "content-type": "application/merge-patch+json",
      }),
      url,
      bodyRequired: true,
    });

    assert.deepEqual(result, { ok: true });
  });
});

describe("isActiveSessionFresh", () => {
  const now = new Date("2026-12-04T12:00:00.000Z");
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * HOUR_MS);

  it("accepts a session 11 hours old", () => {
    assert.equal(isActiveSessionFresh(hoursAgo(11), now), true);
  });

  it("rejects a session 13 hours old", () => {
    assert.equal(isActiveSessionFresh(hoursAgo(13), now), false);
  });

  it("accepts a session exactly 12 hours old (inclusive <= boundary)", () => {
    assert.equal(isActiveSessionFresh(hoursAgo(12), now), true);
  });

  it("accepts an ISO string within the freshness window", () => {
    assert.equal(isActiveSessionFresh(hoursAgo(1).toISOString(), now), true);
  });

  it("rejects null, undefined, and invalid timestamps", () => {
    assert.equal(isActiveSessionFresh(null, now), false);
    assert.equal(isActiveSessionFresh(undefined, now), false);
    assert.equal(isActiveSessionFresh("not-a-date", now), false);
    assert.equal(isActiveSessionFresh(new Date("not-a-date"), now), false);
  });
});
