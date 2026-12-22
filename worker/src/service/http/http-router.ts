import { ForbiddenOriginException } from "#business-logic-abstractions/errors/application.exception";
import type { ServiceContainer } from "#service/composition/service-container";
import { buildCorsHeaders } from "#service/cors/cors-headers";
import {
  jsonResponse,
  mapErrorToProblemResponse,
} from "#service/problem-details/problem-details.mapper";

async function resolveStudentKeyAsync(
  request: Request,
  container: ServiceContainer,
): Promise<string> {
  const headerId = (request.headers.get("X-Student-Id") ?? "")
    .trim()
    .slice(0, 36);
  if (/^[a-zA-Z0-9_-]{1,36}$/.test(headerId)) {
    return headerId;
  }
  const ip = (request.headers.get("CF-Connecting-IP") ?? "").trim();
  if (ip.length > 0) {
    const hash = await container.crypto.sha256HexAsync(ip);
    return `ip-${hash.slice(0, 12)}`;
  }
  return "anon";
}

function resolveTraceId(request: Request): string {
  const ray = (request.headers.get("CF-Ray") ?? "").trim();
  if (ray.length > 0) {
    return ray;
  }
  return crypto.randomUUID().replaceAll("-", "");
}

export async function handleHttpRequestAsync(
  request: Request,
  container: ServiceContainer,
): Promise<Response> {
  const url = new URL(request.url);
  const origin = request.headers.get("Origin");
  const cors = buildCorsHeaders(origin, container.settings.allowedOrigins);
  const traceId = resolveTraceId(request);

  try {
    if (request.method === "OPTIONS") {
      if (origin !== null && !container.settings.allowedOrigins.has(origin)) {
        throw new ForbiddenOriginException();
      }
      return new Response(null, { status: 204, headers: cors });
    }

    if (origin !== null && !container.settings.allowedOrigins.has(origin)) {
      throw new ForbiddenOriginException();
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return jsonResponse(
        await container.healthController.getAsync(),
        200,
        cors,
      );
    }

    if (url.pathname === "/admin/pin" || url.pathname === "/admin/pins") {
      const adminToken = (request.headers.get("X-Admin-Token") ?? "").trim();
      if (request.method === "POST" && url.pathname === "/admin/pin") {
        return jsonResponse(
          await container.pinCommandController.mintAsync(request, adminToken),
          200,
          cors,
        );
      }
      if (request.method === "GET" && url.pathname === "/admin/pins") {
        return jsonResponse(
          await container.pinController.listAsync(adminToken),
          200,
          cors,
        );
      }
      if (request.method === "DELETE" && url.pathname === "/admin/pins") {
        return jsonResponse(
          await container.pinCommandController.revokeAsync(request, adminToken),
          200,
          cors,
        );
      }
      return jsonResponse(
        { error: "Method not allowed for admin endpoint." },
        405,
        cors,
      );
    }

    if (url.pathname === "/admin/roster") {
      const adminToken = (request.headers.get("X-Admin-Token") ?? "").trim();
      if (request.method === "POST") {
        return jsonResponse(
          await container.rosterCommandController.syncAsync(
            request,
            adminToken,
          ),
          200,
          cors,
        );
      }
      if (request.method === "GET") {
        return jsonResponse(
          await container.rosterController.getStatusAsync(adminToken),
          200,
          cors,
        );
      }
      if (request.method === "DELETE") {
        return jsonResponse(
          await container.rosterCommandController.revokeAsync(
            request,
            adminToken,
          ),
          200,
          cors,
        );
      }
      return jsonResponse(
        { error: "Method not allowed for admin endpoint." },
        405,
        cors,
      );
    }

    if (request.method === "POST" && url.pathname === "/auth/student") {
      const ip = (request.headers.get("CF-Connecting-IP") ?? "").trim();
      const rateLimitKey =
        ip.length > 0
          ? `ip-${(await container.crypto.sha256HexAsync(ip)).slice(0, 16)}`
          : await resolveStudentKeyAsync(request, container);
      return jsonResponse(
        await container.studentAuthCommandController.loginAsync(
          request,
          rateLimitKey,
        ),
        200,
        cors,
      );
    }

    if (/^\/(?:admin\/)?(?:learning|polls)(?:\/|$)/.test(url.pathname)) {
      const response = await container.classroom.handle(request);
      const headers = new Headers(response.headers);
      for (const [key, value] of Object.entries(cors)) headers.set(key, value);
      headers.set("Cache-Control", "private, no-store");
      return new Response(response.body, { status: response.status, headers });
    }
    const providedPin = (request.headers.get("X-Class-Pin") ?? "").trim();
    const studentToken = (request.headers.get("X-Student-Token") ?? "").trim();
    const studentKey = await resolveStudentKeyAsync(request, container);

    if (request.method === "GET" && url.pathname === "/quota") {
      return jsonResponse(
        {
          outputLimit: container.settings.maxTokens,
          complexLimit: Math.max(container.settings.maxTokens, 1536),
          ...(await container.quotaController.getAsync({
            studentToken,
            providedPin,
            fallbackStudentKey: studentKey,
          })),
        },
        200,
        cors,
      );
    }

    if (request.method === "POST" && url.pathname === "/ask") {
      const reply = await container.tutorCommandController.askAsync(request, {
        studentKey,
        studentToken,
        providedPin,
      });
      const receipt = await container.classroom
        .receipt(studentToken, reply)
        .catch(() => undefined);
      return jsonResponse({ ...reply, receipt }, 200, cors, {
        "Cache-Control": "private, no-store",
      });
    }

    return jsonResponse(
      {
        error:
          "Not found. Use GET /health, GET /quota, POST /auth/student, or POST /ask.",
      },
      404,
      cors,
    );
  } catch (err) {
    return mapErrorToProblemResponse(err, {
      instance: url.pathname,
      traceId,
      clock: container.clock,
      logger: container.logger,
      corsHeaders: cors,
    });
  }
}
