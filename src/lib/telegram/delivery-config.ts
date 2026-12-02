
import "server-only";

export interface TelegramDeliveryConfig {
  baseUrl: string;
  secret: string;
  timeoutMs: number;
}

function normalizeBaseUrl(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

function normalizeTimeout(value: string | undefined): number {
  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed) || parsed < 1000) {
    return 30000;
  }

  return Math.min(parsed, 120000);
}

export function getTelegramDeliveryConfig(): TelegramDeliveryConfig {
  const baseUrl = normalizeBaseUrl(
    process.env.TELEGRAM_DELIVERY_URL || ""
  );

  const secret = process.env.TELEGRAM_DELIVERY_SECRET || "";

  if (!baseUrl) {
    throw new Error(
      "TELEGRAM_DELIVERY_URL is missing from environment variables."
    );
  }

  if (!secret) {
    throw new Error(
      "TELEGRAM_DELIVERY_SECRET is missing from environment variables."
    );
  }

  try {
    const parsedUrl = new URL(baseUrl);

    if (
      process.env.NODE_ENV === "production" &&
      parsedUrl.protocol !== "https:"
    ) {
      throw new Error(
        "Telegram Delivery Service must use HTTPS in production."
      );
    }
  } catch {
    throw new Error(
      "TELEGRAM_DELIVERY_URL must be a valid URL."
    );
  }

  return {
    baseUrl,
    secret,
    timeoutMs: normalizeTimeout(
      process.env.TELEGRAM_DELIVERY_TIMEOUT
    ),
  };
}

export function isTelegramDeliveryConfigured(): boolean {
  return Boolean(
    process.env.TELEGRAM_DELIVERY_URL?.trim() &&
    process.env.TELEGRAM_DELIVERY_SECRET?.trim()
  );
}
