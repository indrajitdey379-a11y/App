
import "server-only";

import { NextRequest } from "next/server";

export interface OriginCheckResult {
  allowed: boolean;
  reason?: string;
}

export function verifyRequestOrigin(
  request: NextRequest
): OriginCheckResult {
  const requestOrigin = request.nextUrl.origin;

  const originHeader = request.headers.get("origin");
  const refererHeader = request.headers.get("referer");

  // Reject explicitly cross-site browser requests.
  const fetchSite = request.headers.get("sec-fetch-site");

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
        reason: "Invalid request origin.",
      };
    }
  }

  // Requests without Origin and Referer may come from
  // non-browser clients. Authentication is still required
  // separately for protected endpoints.
  if (!suppliedOrigin) {
    return { allowed: true };
  }

  try {
    const normalizedOrigin = new URL(suppliedOrigin).origin;

    if (normalizedOrigin !== requestOrigin) {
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

  return { allowed: true };
}
