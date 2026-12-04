import { getRequestSession } from "@/app/lib/request-session";
import { handleRouteError } from "@/app/lib/api-error";
import { cache, cacheKeys } from "@/app/lib/cache";
import {
  UnauthorizedError,
  ValidationError,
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

export async function PATCH(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();

  try {
    const guardResponse = guardMutation(request, { bodyRequired: true });
    if (guardResponse) {
      return guardResponse;
    }

    const params = await props.params;
    const { success, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.write
    );
    logger.apiRequest("PATCH", `/api/todos/${params.id}`, identifier);

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const body = await request.json();
    const validated = validateStrict<{
      title?: string;
      completed?: boolean;
      priority?: string;
      dueDate?: Date | null;
    }>(body, {
      title: { type: "string", min: 1, max: 500 },
      completed: { type: "boolean" },
      priority: { type: "string", values: ["low", "medium", "high"] },
      dueDate: { type: "date", nullable: true },
    });

    if (Object.keys(validated).length === 0) {
      throw new ValidationError("No fields to update");
    }

    const updated = await prisma.todo.updateMany({
      where: {
        id: params.id,
        userId: session.user.id,
      },
      data: {
        ...(validated.title !== undefined && { title: validated.title }),
        ...(validated.completed !== undefined && {
          completed: validated.completed,
        }),
        ...(validated.priority !== undefined && {
          priority: validated.priority,
        }),
        ...(validated.dueDate !== undefined && {
          dueDate: validated.dueDate,
        }),
      },
    });

    await cache.del(cacheKeys.todos(session.user.id));

    const elapsed = Date.now() - startTime;
    logger.apiResponse("PATCH", `/api/todos/${params.id}`, 200, elapsed);

    return NextResponse.json({ success: updated.count > 0 }, { headers });
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "PATCH",
      path: "/api/todos/[id]",
      startTime,
    });
  }
}

export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();

  try {
    const guardResponse = guardMutation(request);
    if (guardResponse) {
      return guardResponse;
    }

    const params = await props.params;
    const { success, headers, identifier } = await withRateLimit(
      request,
      rateLimiters.write
    );
    logger.apiRequest("DELETE", `/api/todos/${params.id}`, identifier);

    if (!success) {
      return createRateLimitResponse(headers);
    }

    const session = await getRequestSession(request);
    if (!session?.user?.id) {
      throw new UnauthorizedError();
    }

    const deleted = await prisma.todo.deleteMany({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    await cache.del(cacheKeys.todos(session.user.id));

    const elapsed = Date.now() - startTime;
    logger.apiResponse("DELETE", `/api/todos/${params.id}`, 200, elapsed);

    return NextResponse.json({ success: deleted.count > 0 }, { headers });
  } catch (error) {
    return handleRouteError(error, {
      request,
      method: "DELETE",
      path: "/api/todos/[id]",
      startTime,
    });
  }
}
