
import "server-only";

import { NextRequest } from "next/server";

export interface OriginCheckResult {
  allowed: boolean;
  reason?: string;
}

export function verifyRequestOrigin(
  request: NextRequest
): OriginCheckResult {
  const expectedOrigin = request.nextUrl.origin;

  const originHeader = request.headers.get("origin");
  const refererHeader = request.headers.get("referer");
  const fetchSite = request.headers.get("sec-fetch-site");

  // Reject cross-site browser requests.
  if (fetchSite === "cross-site") {
    return {
      allowed: false,
      reason: "Cross-site requests are not allowed.",
    };
  }

  let suppliedOrigin: string | null = null;

  if (originHeader) {
    suppliedOrigin = originHeader;
  } else if (refererHeader) {
    try {
      suppliedOrigin = new URL(refererHeader).origin;
    } catch {
      return {
        allowed: false,
        reason: "Invalid Referer header.",
      };
    }
  }

  // State-changing delivery requests must provide
  // an Origin or Referer header.
  if (!suppliedOrigin) {
    return {
      allowed: false,
      reason: "Missing request origin.",
    };
  }

  try {
    const normalizedOrigin = new URL(suppliedOrigin).origin;

    if (normalizedOrigin !== expectedOrigin) {
      return {
        allowed: false,
        reason: "Request origin does not match this website.",
      };
    }
  } catch {
    return {
      allowed: false,
      reason: "Invalid request origin.",
    };
  }

  return {
    allowed: true,
  };
}
