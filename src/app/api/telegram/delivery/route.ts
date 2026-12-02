
import { NextRequest, NextResponse } from "next/server";

import {
  createDeliveryTicket,
  type DeliveryMode,
} from "@/lib/telegram/telegram-delivery";

import { DeliveryServiceError } from "@/lib/telegram/delivery-client";

import { checkRateLimit } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ALLOWED_MODES: DeliveryMode[] = [
  "stream",
  "download",
];

function getRequestData(body: unknown): {
  mediaId: string;
  mode: DeliveryMode;
} | null {
  if (
    typeof body !== "object" ||
    body === null ||
    !("mediaId" in body) ||
    !("mode" in body)
  ) {
    return null;
  }

  const data = body as Record<string, unknown>;

  if (
    typeof data.mediaId !== "string" ||
    typeof data.mode !== "string"
  ) {
    return null;
  }

  const mediaId = data.mediaId.trim();

  if (
    !mediaId ||
    mediaId.length > 200 ||
    !/^[a-zA-Z0-9_-]+$/.test(mediaId)
  ) {
    return null;
  }

  if (!ALLOWED_MODES.includes(data.mode as DeliveryMode)) {
    return null;
  }

  return {
    mediaId,
    mode: data.mode as DeliveryMode,
  };
}

export async function POST(request: NextRequest) {
  try {
    // Rate limit: 10 requests per IP per minute.
    const rateLimit = await checkRateLimit(
      request.headers,
      "telegram-delivery-ticket",
      {
        limit: 10,
        windowMs: 60_000,
      }
    );

    if (!rateLimit.allowed) {
      const retryAfter = Math.max(
        1,
        Math.ceil((rateLimit.resetAt - Date.now()) / 1000)
      );

      return NextResponse.json(
        {
          success: false,
          message: "Too many delivery requests. Please try again later.",
          retryAfter,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfter),
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const contentLength = Number(
      request.headers.get("content-length") || 0
    );

    if (contentLength > 4096) {
      return NextResponse.json(
        {
          success: false,
          message: "Request body is too large.",
        },
        { status: 413 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request.",
        },
        { status: 400 }
      );
    }

    const requestData = getRequestData(body);

    if (!requestData) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid media ID or delivery mode.",
        },
        { status: 400 }
      );
    }

    const ticket = await createDeliveryTicket(
      requestData.mediaId,
      requestData.mode
    );

    return NextResponse.json(
      {
        success: true,
        message: "Delivery ticket created successfully.",
        data: ticket,
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "private, no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error(
      "[ChitroBari] Delivery ticket API error:",
      error
    );

    if (error instanceof DeliveryServiceError) {
      const status = [400, 502, 503, 504].includes(error.status)
        ? error.status
        : 502;

      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create delivery ticket.",
      },
      { status: 500 }
    );
  }
}
