
import { NextResponse } from "next/server";

import {
  isTelegramDeliveryConfigured,
  getTelegramDeliveryConfig,
} from "@/lib/telegram/delivery-config";

import { requestDeliveryService } from "@/lib/telegram/delivery-client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface DeliveryHealthResponse {
  status?: string;
  service?: string;
  uptime?: number;
}

export async function GET() {
  const checkedAt = new Date().toISOString();

  if (!isTelegramDeliveryConfigured()) {
    return NextResponse.json(
      {
        success: false,
        service: "telegram-delivery",
        status: "not_configured",
        message: "Delivery Service environment variables are missing.",
        checkedAt,
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  try {
    const config = getTelegramDeliveryConfig();

    const response =
      await requestDeliveryService<DeliveryHealthResponse>(
        "/health",
        {
          method: "GET",
          timeoutMs: Math.min(config.timeoutMs, 10000),
        }
      );

    const serviceStatus = response.data?.status;

    if (
      serviceStatus !== "ok" &&
      serviceStatus !== "healthy"
    ) {
      return NextResponse.json(
        {
          success: false,
          service: "telegram-delivery",
          status: "unhealthy",
          message: "Delivery Service did not report a healthy status.",
          checkedAt,
        },
        {
          status: 503,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    return NextResponse.json(
      {
        success: true,
        service: "telegram-delivery",
        status: "healthy",
        message: "Delivery Service is responding.",
        uptime: response.data?.uptime ?? null,
        checkedAt,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error(
      "[ChitroBari] Delivery health check failed:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        service: "telegram-delivery",
        status: "offline",
        message: "Delivery Service is unavailable.",
        checkedAt,
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
