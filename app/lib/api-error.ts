import { NextResponse } from "next/server";

import { getErrorStatus, handleApiError } from "./errors";
import { logger } from "./logger";
import { getRequestId } from "./request-id";

export function handleRouteError(
  error: unknown,
  options: {
    request: { headers: Headers };
    method: string;
    path: string;
    startTime: number;
  }
): NextResponse {
  const requestId = getRequestId(options.request);
  const status = getErrorStatus(error);

  logger.apiResponse(
    options.method,
    options.path,
    status,
    Date.now() - options.startTime,
    requestId
  );

  return handleApiError(error, { requestId });
}
