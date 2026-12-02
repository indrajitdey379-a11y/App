
import "server-only";

import {
  getTelegramDeliveryConfig,
  isTelegramDeliveryConfigured,
} from "@/lib/telegram/delivery-config";

export type DeliveryHttpMethod = "GET" | "POST";

export interface DeliveryRequestOptions {
  method?: DeliveryHttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
}

export interface DeliveryResponse<T> {
  success: boolean;
  status: number;
  data: T | null;
  message: string;
}

export class DeliveryServiceError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "DeliveryServiceError";
    this.status = status;
  }
}

function validateEndpoint(endpoint: string): string {
  const normalized = endpoint.trim();

  if (
    !normalized ||
    !normalized.startsWith("/") ||
    normalized.startsWith("//") ||
    normalized.includes("\\")
  ) {
    throw new DeliveryServiceError(
      "Invalid Delivery Service endpoint.",
      400
    );
  }

  return normalized;
}

export async function requestDeliveryService<T>(
  endpoint: string,
  options: DeliveryRequestOptions = {}
): Promise<DeliveryResponse<T>> {
  if (!isTelegramDeliveryConfigured()) {
    throw new DeliveryServiceError(
      "Telegram Delivery Service is not configured.",
      503
    );
  }

  const config = getTelegramDeliveryConfig();
  const safeEndpoint = validateEndpoint(endpoint);
  const method = options.method || "GET";

  const timeoutMs = Math.min(
    Math.max(options.timeoutMs || config.timeoutMs, 1000),
    120000
  );

  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    timeoutMs
  );

  try {
    const response = await fetch(
      `${config.baseUrl}${safeEndpoint}`,
      {
        method,
        headers: {
          Accept: "application/json",
          "X-Delivery-Secret": config.secret,
          ...(options.body !== undefined
            ? { "Content-Type": "application/json" }
            : {}),
          ...options.headers,
        },
        ...(options.body !== undefined
          ? { body: JSON.stringify(options.body) }
          : {}),
        signal: controller.signal,
        cache: "no-store",
        redirect: "error",
      }
    );

    const responseText = await response.text();

    let responseData: unknown = null;

    if (responseText) {
      try {
        responseData = JSON.parse(responseText);
      } catch {
        throw new DeliveryServiceError(
          "Delivery Service returned an invalid response.",
          502
        );
      }
    }

    if (!response.ok) {
      const message =
        typeof responseData === "object" &&
        responseData !== null &&
        "message" in responseData &&
        typeof responseData.message === "string"
          ? responseData.message
          : "Delivery Service request failed.";

      throw new DeliveryServiceError(
        message,
        response.status
      );
    }

    return {
      success: true,
      status: response.status,
      data: responseData as T,
      message: "Delivery Service request completed.",
    };
  } catch (error) {
    if (error instanceof DeliveryServiceError) {
      throw error;
    }

    if (controller.signal.aborted) {
      throw new DeliveryServiceError(
        "Delivery Service request timed out.",
        504
      );
    }

    console.error(
      "[ChitroBari] Delivery Service connection error:",
      error
    );

    throw new DeliveryServiceError(
      "Unable to connect to Delivery Service.",
      502
    );
  } finally {
    clearTimeout(timeout);
  }
}
