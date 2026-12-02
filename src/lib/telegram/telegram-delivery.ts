
import "server-only";

import {
  requestDeliveryService,
  DeliveryServiceError,
} from "@/lib/telegram/delivery-client";

export type DeliveryMode = "stream" | "download";

export interface DeliveryTicket {
  ticketId: string;
  mediaId: string;
  mode: DeliveryMode;
  deliveryUrl: string;
  expiresAt: string;
}

interface DeliveryTicketResponse {
  ticketId: string;
  mediaId: string;
  mode: DeliveryMode;
  deliveryUrl: string;
  expiresAt: string;
}

function validateMediaId(mediaId: string): string {
  const value = mediaId.trim();

  if (
    !value ||
    value.length > 200 ||
    !/^[a-zA-Z0-9_-]+$/.test(value)
  ) {
    throw new DeliveryServiceError(
      "Invalid media ID.",
      400
    );
  }

  return value;
}

function validateTicket(
  data: DeliveryTicketResponse,
  expectedMediaId: string,
  expectedMode: DeliveryMode
): DeliveryTicket {
  if (
    !data ||
    typeof data.ticketId !== "string" ||
    typeof data.mediaId !== "string" ||
    typeof data.deliveryUrl !== "string" ||
    typeof data.expiresAt !== "string"
  ) {
    throw new DeliveryServiceError(
      "Invalid delivery ticket response.",
      502
    );
  }

  if (
    data.mediaId !== expectedMediaId ||
    data.mode !== expectedMode
  ) {
    throw new DeliveryServiceError(
      "Delivery ticket does not match the requested media.",
      502
    );
  }

  const expiry = Date.parse(data.expiresAt);

  if (!Number.isFinite(expiry) || expiry <= Date.now()) {
    throw new DeliveryServiceError(
      "Delivery ticket has expired or is invalid.",
      502
    );
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(data.deliveryUrl);
  } catch {
    throw new DeliveryServiceError(
      "Invalid delivery URL.",
      502
    );
  }

  if (
    parsedUrl.protocol !== "https:" &&
    process.env.NODE_ENV === "production"
  ) {
    throw new DeliveryServiceError(
      "Secure HTTPS delivery URL is required.",
      502
    );
  }

  if (
    parsedUrl.protocol !== "https:" &&
    parsedUrl.protocol !== "http:"
  ) {
    throw new DeliveryServiceError(
      "Unsupported delivery URL protocol.",
      502
    );
  }

  return {
    ticketId: data.ticketId,
    mediaId: data.mediaId,
    mode: data.mode,
    deliveryUrl: parsedUrl.toString(),
    expiresAt: data.expiresAt,
  };
}

export async function createDeliveryTicket(
  mediaId: string,
  mode: DeliveryMode
): Promise<DeliveryTicket> {
  const safeMediaId = validateMediaId(mediaId);

  if (mode !== "stream" && mode !== "download") {
    throw new DeliveryServiceError(
      "Unsupported delivery mode.",
      400
    );
  }

  const response =
    await requestDeliveryService<DeliveryTicketResponse>(
      "/v1/delivery/tickets",
      {
        method: "POST",
        body: {
          mediaId: safeMediaId,
          mode,
        },
      }
    );

  if (!response.success || !response.data) {
    throw new DeliveryServiceError(
      "Unable to create delivery ticket.",
      502
    );
  }

  return validateTicket(
    response.data,
    safeMediaId,
    mode
  );
}
