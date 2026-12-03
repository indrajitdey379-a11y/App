
import "server-only";

import { getBotFileById } from "@/lib/telegram/bot-database";
import { DeliveryServiceError } from "@/lib/telegram/delivery-client";

export interface VerifiedMediaAccess {
  mediaId: string;
  fileType: string;
  mimeType: string | null;
  fileSize: number;
  fileName: string;
}

const MAX_DELIVERY_FILE_SIZE = 20 * 1024 * 1024 * 1024;

export async function verifyMediaAccess(
  mediaId: string
): Promise<VerifiedMediaAccess> {
  const normalizedId = mediaId.trim();

  if (
    !normalizedId ||
    normalizedId.length > 200 ||
    !/^[a-zA-Z0-9_-]+$/.test(normalizedId)
  ) {
    throw new DeliveryServiceError(
      "Invalid media identifier.",
      400
    );
  }

  const file = await getBotFileById(normalizedId);

  if (!file) {
    throw new DeliveryServiceError(
      "Requested media was not found.",
      404
    );
  }

  const fileType = String(file.file_type || "").toLowerCase();

  if (fileType !== "video") {
    throw new DeliveryServiceError(
      "Only video files are available for delivery.",
      415
    );
  }

  const fileSize = Number(file.file_size);

  if (
    !Number.isSafeInteger(fileSize) ||
    fileSize <= 0 ||
    fileSize > MAX_DELIVERY_FILE_SIZE
  ) {
    throw new DeliveryServiceError(
      "This media file has an unsupported file size.",
      413
    );
  }

  return {
    mediaId: normalizedId,
    fileType,
    mimeType: file.mime_type || null,
    fileSize,
    fileName: String(file.file_name || "Unknown video"),
  };
}
