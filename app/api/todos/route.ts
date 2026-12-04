import { getRequestSession } from "@/app/lib/request-session";
import { handleRouteError } from "@/app/lib/api-error";
import { cache, cacheKeys } from "@/app/lib/cache";
import {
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
    logger.apiRequest("GET", "/api/todos", identifier);

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const cacheKey = cacheKeys.todos(session.user.id);
    const cached = await cache.get(cacheKey);

    if (cached) {
      const elapsed = Date.now() - startTime;
      logger.apiResponse("GET", "/api/todos", 200, elapsed);
      return NextResponse.json(
        { todos: cached },
        { headers: { ...headers, "X-Cache": "HIT" } }
      );
    }

    const todos = await prisma.todo.findMany({
      where: { userId: session.user.id },
      orderBy: [
        { completed: "asc" },
        { dueDate: "asc" },
        { priority: "desc" },
        { createdAt: "desc" },
      ],
    });

    await cache.set(cacheKey, todos, 30);

    const elapsed = Date.now() - startTime;
    logger.apiResponse("GET", "/api/todos", 200, elapsed);

    return NextResponse.json(
      { todos },
      { headers: { ...headers, "X-Cache": "MISS" } }
    );
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "GET",
      path: "/api/todos",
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
    logger.apiRequest("POST", "/api/todos", identifier);

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const body = await request.json();
    const validated = validateStrict<{
      title: string;
      priority?: string;
      dueDate?: Date | null;
    }>(body, {
      title: { type: "string", required: true, min: 1, max: 500 },
      priority: { type: "string", values: ["low", "medium", "high"] },
      dueDate: { type: "date", nullable: true },
    });

    const todo = await prisma.todo.create({
      data: {
        userId: session.user.id,
        title: validated.title,
        priority: validated.priority || "medium",
        dueDate: validated.dueDate ?? null,
      },
    });

    await cache.del(cacheKeys.todos(session.user.id));

    const elapsed = Date.now() - startTime;
    logger.apiResponse("POST", "/api/todos", 200, elapsed);

    return NextResponse.json({ todo }, { headers });
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "POST",
      path: "/api/todos",
      startTime,
    });
  }
}
