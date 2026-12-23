
import { Capacitor, CapacitorHttp } from "@capacitor/core";

const API_BASE = "https://app-zeta-ebon.vercel.app";

export type LinkAction = "stream" | "download";

export interface TemporaryLinkResponse {
  success: boolean;
  url?: string;
  action?: LinkAction;
  expiresAt?: string | null;
  validForSeconds?: number;
  message?: string;
}

export async function generateTemporaryLink(
  fileId: string,
  action: LinkAction
): Promise<TemporaryLinkResponse> {
  if (!navigator.onLine) {
    throw new Error("Internet connection is required.");
  }

  if (!fileId.trim()) {
    throw new Error("Invalid file ID.");
  }

  const url = `${API_BASE}/api/telegram/temporary-link`;

  const body = {
    fileId: fileId.trim(),
    action,
  };

  let result: TemporaryLinkResponse;

  try {
    if (Capacitor.isNativePlatform()) {
      const response = await CapacitorHttp.request({
        url,
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        data: body,
        connectTimeout: 20000,
        readTimeout: 60000,
      });

      result =
        typeof response.data === "string"
          ? JSON.parse(response.data)
          : response.data;
      
      if (response.status < 200 || response.status >= 300) {
        throw new Error(
          result?.message || `Server error: ${response.status}`
        );
      }
    } else {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        cache: "no-store",
      });

      result = await response.json();

      if (!response.ok) {
        throw new Error(
          result?.message || `Server error: ${response.status}`
        );
      }
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }

    throw new Error("Unable to connect to ChitroBari server.");
  }

  if (!result?.success || !result.url) {
    throw new Error(
      result?.message || "Temporary link generation failed."
    );
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(result.url);
  } catch {
    throw new Error("Server returned an invalid temporary link.");
  }

  if (!["https:", "http:"].includes(parsedUrl.protocol)) {
    throw new Error("Unsupported temporary link.");
  }

  return result;
}
