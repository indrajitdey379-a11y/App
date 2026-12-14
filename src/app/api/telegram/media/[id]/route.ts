
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface BackendMediaData {
  id: string;
  catalogId: string;
  tmdbId?: number | null;
  title: string;
  type: "movie" | "series";
  year?: number | null;
  overview?: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  qualities?: string[];
  sources?: string[];
  languages?: string[];
  variants?: unknown[];
  seasons?: unknown[];
  seasonPacks?: unknown[];
  totalSeasons?: number;
  totalEpisodes?: number;
  fileCount?: number;
  fileSize?: number;
}

interface BackendResponse {
  success: boolean;
  error?: string;
  message?: string;
  data?: BackendMediaData | {
    data?: BackendMediaData;
  };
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

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!id?.trim() || id.length > 200) {
      return NextResponse.json(
        { success: false, message: "Invalid media ID." },
        { status: 400 }
      );
    }

    const { baseUrl, apiKey } = getConfiguration();

    const url = new URL(
      `/api/website/media/${encodeURIComponent(id)}`,
      baseUrl.origin
    );

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
        "X-API-Key": apiKey,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(25000),
    });

    const result = (await response.json().catch(() => null))
      as BackendResponse | null;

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
            "Invalid response from Bot API.",
        },
        { status: 502 }
      );
    }

    // Backend currently wraps the media object inside data.data.
    // Also accept data directly for compatibility.
    const payload = result.data;

    const mediaData =
      payload && "data" in payload && payload.data
        ? payload.data
        : payload as BackendMediaData | undefined;

    if (
      !mediaData ||
      typeof mediaData.id !== "string" ||
      typeof mediaData.title !== "string" ||
      !["movie", "series"].includes(mediaData.type)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid media details received from Bot API.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: mediaData,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      }
    );
  } catch (error) {
    console.error("[ChitroBari] Media API error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to load media.",
      },
      { status: 500 }
    );
  }
}
