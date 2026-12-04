import { getRequestSession } from "@/app/lib/request-session";
import { handleRouteError } from "@/app/lib/api-error";
import {
  NotFoundError,
  UnauthorizedError,
  validateStrict,
} from "@/app/lib/errors";
import { logger } from "@/app/lib/logger";
import prisma from "@/app/lib/prisma";
import {
  createRateLimitResponse,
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
    logger.apiRequest("GET", "/api/user/subjects", identifier);

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { customSubjects: true },
    });

    const elapsed = Date.now() - startTime;
    logger.apiResponse("GET", "/api/user/subjects", 200, elapsed);

    return NextResponse.json(
      { customSubjects: user?.customSubjects || [] },
      { headers }
    );
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "GET",
      path: "/api/user/subjects",
      startTime,
    });
  }
}

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const guardResponse = guardMutation(request, { bodyRequired: true });
    if (guardResponse) {
      return guardResponse;
    }

    const { success, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.write
    );
    logger.apiRequest("POST", "/api/user/subjects", identifier);

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const body = await request.json();
    const validated = validateStrict<{ subject: string }>(body, {
      subject: { type: "string", required: true, min: 1, max: 50 },
    });

    const trimmed = validated.subject.trim();

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { customSubjects: true },
    });

    if (user?.customSubjects.includes(trimmed)) {
      return NextResponse.json(
        { error: "Subject already exists" },
        { status: 400, headers }
      );
    }

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        customSubjects: {
          push: trimmed,
        },
      },
      select: { customSubjects: true },
    });

    const elapsed = Date.now() - startTime;
    logger.apiResponse("POST", "/api/user/subjects", 200, elapsed);

    return NextResponse.json(
      {
        success: true,
        customSubjects: updatedUser.customSubjects,
      },
      { headers }
    );
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "POST",
      path: "/api/user/subjects",
      startTime,
    });
  }
}

export async function DELETE(request: NextRequest) {
  const startTime = Date.now();

  try {
    const guardResponse = guardMutation(request, { bodyRequired: true });
    if (guardResponse) {
      return guardResponse;
    }

    const { success, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.write
    );
    logger.apiRequest("DELETE", "/api/user/subjects", identifier);

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const body = await request.json();
    const validated = validateStrict<{ subject: string }>(body, {
      subject: { type: "string", required: true, min: 1, max: 50 },
    });

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { customSubjects: true },
    });

    if (!user) {
      throw new NotFoundError("User");
    }

    const updatedSubjects = user.customSubjects.filter(
      (s) => s !== validated.subject
    );

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        customSubjects: updatedSubjects,
      },
      select: { customSubjects: true },
    });

    const elapsed = Date.now() - startTime;
    logger.apiResponse("DELETE", "/api/user/subjects", 200, elapsed);

    return NextResponse.json(
      {
        success: true,
        customSubjects: updatedUser.customSubjects,
      },
      { headers }
    );
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "DELETE",
      path: "/api/user/subjects",
      startTime,
    });
  }
}
