
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface MediaVariant {
  id: string;
  fileName?: string | null;
  quality: string | null;
  resolution: string | null;
  source: string | null;
  codec: string | null;
  audio: string | null;
  language: string | null;
  fileSize: number;
}

interface Episode {
  episodeNumber: number;
  title: string;
  variants: MediaVariant[];
}

interface Season {
  seasonNumber: number;
  episodes: Episode[];
}

interface SeasonPack {
  seasonNumber: number;
  title: string;
  variants: MediaVariant[];
}

interface BackendMediaResponse {
  success: boolean;
  error?: string;
  id?: string;
  catalogId?: string;
  tmdbId?: number | null;
  title?: string;
  type?: "movie" | "series";
  year?: number | null;
  overview?: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  variants?: MediaVariant[];
  seasons?: Season[];
  seasonPacks?: SeasonPack[];
  totalSeasons?: number;
  totalEpisodes?: number;
  fileCount?: number;
  fileSize?: number;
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

    const result =
      (await response.json().catch(() => null)) as
        | BackendMediaResponse
        | null;

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message:
            result?.error ||
            `Bot API returned HTTP ${response.status}.`,
        },
        { status: response.status }
      );
    }

    if (
      !result ||
      result.success !== true ||
      !result.id ||
      !result.title ||
      !["movie", "series"].includes(result.type || "")
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            result?.error || "Invalid media response from Bot API.",
        },
        { status: 502 }
      );
    }

    // Backend sends fields at the top level, not inside result.data.
    const data = {
      ...result,
      success: undefined,
      error: undefined,
    };

    return NextResponse.json(
      {
        success: true,
        data,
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
