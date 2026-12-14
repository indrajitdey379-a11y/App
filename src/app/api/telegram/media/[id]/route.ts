
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface RailwayVariant {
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

interface RailwayEpisode {
  episodeNumber: number;
  title: string;
  variants: RailwayVariant[];
}

interface RailwaySeason {
  seasonNumber: number;
  episodes: RailwayEpisode[];
}

interface RailwaySeasonPack {
  seasonNumber: number;
  title: string;
  variants: RailwayVariant[];
}

interface RailwayMediaResponse {
  success?: boolean;
  error?: string;
  message?: string;
  data?: {
    id: string;
    title: string;
    type: "movie" | "series";
    year?: number | null;
    variants?: RailwayVariant[];
    seasons?: RailwaySeason[];
    seasonPacks?: RailwaySeasonPack[];
  };
}

function getApiConfiguration() {
  const rawBaseUrl = process.env.BOT_API_URL?.trim();
  const apiKey = process.env.WEBSITE_API_KEY?.trim();

  if (!rawBaseUrl) {
    throw new Error("BOT_API_URL is missing.");
  }

  if (!apiKey) {
    throw new Error("WEBSITE_API_KEY is missing.");
  }

  let baseUrl: URL;

  try {
    baseUrl = new URL(rawBaseUrl);
  } catch {
    throw new Error("BOT_API_URL is invalid.");
  }

  if (
    baseUrl.protocol !== "https:" &&
    baseUrl.protocol !== "http:"
  ) {
    throw new Error("BOT_API_URL must use HTTP or HTTPS.");
  }

  return { baseUrl, apiKey };
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!id || id.length > 200) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid media ID.",
        },
        { status: 400 }
      );
    }

    const { baseUrl, apiKey } = getApiConfiguration();

    const url = new URL(
      `/api/website/media/${encodeURIComponent(id)}`,
      baseUrl.origin
    );

    let response: Response;

    try {
      response = await fetch(url.toString(), {
        method: "GET",
        headers: {
          Accept: "application/json",
          "X-API-Key": apiKey,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(25000),
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unknown network error";

      console.error(
        "[ChitroBari] Railway media API connection failed:",
        message
      );

      return NextResponse.json(
        {
          success: false,
          message: "Unable to connect to the media server.",
        },
        { status: 502 }
      );
    }

    const result =
      (await response.json().catch(() => null)) as
        | RailwayMediaResponse
        | null;

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message:
            result?.error ||
            result?.message ||
            "Railway media API request failed.",
        },
        { status: response.status }
      );
    }

    if (
      !result ||
      result.success !== true ||
      !result.data
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            result?.error ||
            result?.message ||
            "Invalid media details response.",
        },
        { status: 502 }
      );
    }

    // Keep the complete backend response.
    // This includes fileName and seasonPacks.
    return NextResponse.json(
      {
        success: true,
        data: result.data,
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
    console.error(
      "[ChitroBari] Media detail API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load media details.",
      },
      { status: 500 }
    );
  }
}
