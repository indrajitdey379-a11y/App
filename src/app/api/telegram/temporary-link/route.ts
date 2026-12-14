
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type LinkAction = "stream" | "download";

interface BackendResponse {
  success?: boolean;
  error?: string;
  message?: string;
  data?: {
    data?: {
      url?: string;
      expiresAt?: string;
      validForSeconds?: number;
    };
    url?: string;
    expiresAt?: string;
    validForSeconds?: number;
  };
  url?: string;
  expiresAt?: string;
  validForSeconds?: number;
}

function getConfiguration() {
  const rawUrl = process.env.BOT_API_URL?.trim();
  const apiKey = process.env.WEBSITE_API_KEY?.trim();

  if (!rawUrl || !apiKey) {
    throw new Error("Bot API configuration is missing.");
  }

  const baseUrl = new URL(rawUrl);

  if (!["https:", "http:"].includes(baseUrl.protocol)) {
    throw new Error("Invalid Bot API URL.");
  }

  return { baseUrl, apiKey };
}

function getLinkData(result: BackendResponse) {
  return result.data?.data ?? result.data ?? result;
}

export async function POST(request: NextRequest) {
  try {
    let body: {
      fileId?: unknown;
      action?: unknown;
    };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request body.",
        },
        { status: 400 }
      );
    }

    const fileId =
      typeof body.fileId === "string" ? body.fileId.trim() : "";

    const action = body.action;

    if (!fileId || fileId.length > 500) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid file ID.",
        },
        { status: 400 }
      );
    }

    if (action !== "stream" && action !== "download") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid action. Use stream or download.",
        },
        { status: 400 }
      );
    }

    const { baseUrl, apiKey } = getConfiguration();

    const backendUrl = new URL(
      "/api/website/temporary-link",
      baseUrl.origin
    );

    const response = await fetch(backendUrl.toString(), {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-API-Key": apiKey,
      },
      body: JSON.stringify({
        fileId,
        action: action as LinkAction,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(60000),
    });

    const result = (await response
      .json()
      .catch(() => null)) as BackendResponse | null;

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message:
            result?.error ||
            result?.message ||
            `Bot API returned HTTP ${response.status}.`,
        },
        { status: response.status }
      );
    }

    if (!result || result.success !== true) {
      return NextResponse.json(
        {
          success: false,
          message:
            result?.error ||
            result?.message ||
            "Unable to generate temporary link.",
        },
        { status: 502 }
      );
    }

    const linkData = getLinkData(result);
    const generatedUrl = linkData?.url;

    if (typeof generatedUrl !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Bot API did not return a valid link.",
        },
        { status: 502 }
      );
    }

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(generatedUrl);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Bot API returned an invalid URL.",
        },
        { status: 502 }
      );
    }

    if (!["https:", "http:"].includes(parsedUrl.protocol)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unsupported temporary link protocol.",
        },
        { status: 502 }
      );
    }

    const expiresAt =
      typeof linkData.expiresAt === "string"
        ? linkData.expiresAt
        : null;

    const validForSeconds =
      typeof linkData.validForSeconds === "number"
        ? linkData.validForSeconds
        : 18000;

    return NextResponse.json(
      {
        success: true,
        url: parsedUrl.toString(),
        action,
        expiresAt,
        validForSeconds,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
          Pragma: "no-cache",
          "X-Content-Type-Options": "nosniff",
        },
      }
    );
  } catch (error) {
    console.error(
      "[ChitroBari] Temporary Link API Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Temporary link generation failed.",
      },
      { status: 500 }
    );
  }
}
