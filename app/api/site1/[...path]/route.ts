import { NextRequest, NextResponse } from "next/server";

const API_URL =
  process.env.NEXT_PUBLIC_SFLYRA_API_URL ||
  "https://open-agentic-web-ivory.vercel.app";

const ALLOWED_PATHS = new Set(["services", "quotes", "health"]);

function corsHeaders(extra?: Record<string, string>) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Idempotency-Key",
    "Cache-Control": "no-store",
    ...extra,
  };
}

async function proxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  const tail = (segments || []).join("/");

  if (!segments?.length || !ALLOWED_PATHS.has(segments[0])) {
    return NextResponse.json(
      { error: "Path not allowed by Site 2 bridge" },
      { status: 403, headers: corsHeaders() }
    );
  }

  const target = `${API_URL}/api/${tail}`;
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  const contentType = request.headers.get("content-type");
  if (contentType) headers["Content-Type"] = contentType;
  const idempotencyKey = request.headers.get("idempotency-key");
  if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;

  const start = performance.now();
  try {
    const upstream = await fetch(target, {
      method: request.method === "POST" ? "POST" : "GET",
      headers,
      body: request.method === "POST" ? await request.text() : undefined,
      cache: "no-store",
    });
    const latencyMs = Math.round(performance.now() - start);
    const body = await upstream.text();

    return new NextResponse(body, {
      status: upstream.status,
      headers: corsHeaders({
        "Content-Type":
          upstream.headers.get("content-type") || "application/json",
        "X-Sflyra-Upstream": target,
        "X-Sflyra-Upstream-Ms": String(latencyMs),
      }),
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: `Unable to reach Site 1 API at ${target}`,
        detail: error instanceof Error ? error.message : String(error),
      },
      { status: 502, headers: corsHeaders() }
    );
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxy(request, context);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxy(request, context);
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}
