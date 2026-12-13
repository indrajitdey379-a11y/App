
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TMDB_API = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";

interface TMDBImage {
  file_path: string;
  width: number;
  height: number;
  vote_average?: number;
}

interface TMDBVideo {
  key: string;
  name: string;
  site: string;
  type: string;
  official?: boolean;
  published_at?: string;
}

interface TMDBDetails {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  tagline?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  last_air_date?: string;
  status?: string;
  runtime?: number | null;
  episode_run_time?: number[];
  vote_average?: number;
  vote_count?: number;
  genres?: Array<{
    id: number;
    name: string;
  }>;
  images?: {
    backdrops?: TMDBImage[];
    posters?: TMDBImage[];
  };
  videos?: {
    results?: TMDBVideo[];
  };
}

function response(
  data: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function imageUrl(
  path: string | null | undefined,
  size: string
): string | null {
  if (!path || !path.startsWith("/")) return null;
  return `${IMAGE_BASE}/${size}${path}`;
}

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.TMDB_API_KEY?.trim();

    if (!apiKey) {
      return response(
        {
          success: false,
          message: "TMDB API key is not configured.",
        },
        503
      );
    }

    const params = request.nextUrl.searchParams;
    const idValue = params.get("id") || "";
    const type = params.get("type") || "movie";

    if (!/^\d+$/.test(idValue)) {
      return response(
        {
          success: false,
          message: "Invalid TMDB ID.",
        },
        400
      );
    }

    if (type !== "movie" && type !== "series") {
      return response(
        {
          success: false,
          message: "Invalid media type.",
        },
        400
      );
    }

    const endpoint = type === "series" ? "tv" : "movie";
    const isV4Token = apiKey.startsWith("eyJ");

    const url = new URL(
      `${TMDB_API}/${endpoint}/${idValue}`
    );

    url.searchParams.set(
      "append_to_response",
      "images,videos"
    );

    url.searchParams.set(
      "include_image_language",
      "en,null"
    );

    if (!isV4Token) {
      url.searchParams.set("api_key", apiKey);
    }

    const tmdbResponse = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
        ...(isV4Token
          ? { Authorization: `Bearer ${apiKey}` }
          : {}),
      },
      signal: AbortSignal.timeout(15000),
      next: { revalidate: 3600 },
    });

    if (!tmdbResponse.ok) {
      console.error(
        "[ChitroBari TMDB Details]",
        tmdbResponse.status,
        await tmdbResponse.text()
      );

      return response(
        {
          success: false,
          message:
            tmdbResponse.status === 404
              ? "TMDB title not found."
              : "TMDB details request failed.",
        },
        tmdbResponse.status === 404 ? 404 : 502
      );
    }

    const item =
      (await tmdbResponse.json()) as TMDBDetails;

    const rawBackdrops = item.images?.backdrops || [];

    const backdrops = rawBackdrops
      .filter((image) => image.file_path)
      .sort(
        (a, b) =>
          (b.vote_average || 0) - (a.vote_average || 0)
      )
      .slice(0, 8)
      .map((image) => ({
        url: imageUrl(image.file_path, "w1280"),
        width: image.width,
        height: image.height,
      }))
      .filter((image) => image.url);

    const videos = item.videos?.results || [];

    const trailer =
      videos.find(
        (video) =>
          video.site === "YouTube" &&
          video.type === "Trailer" &&
          video.official
      ) ||
      videos.find(
        (video) =>
          video.site === "YouTube" &&
          video.type === "Trailer"
      ) ||
      videos.find(
        (video) =>
          video.site === "YouTube" &&
          video.type === "Teaser"
      );

    const title =
      item.title ||
      item.name ||
      item.original_title ||
      item.original_name ||
      "";

    const releaseDate =
      item.release_date || item.first_air_date || null;

    return response({
      success: true,
      data: {
        tmdbId: item.id,
        title,
        originalTitle:
          item.original_title ||
          item.original_name ||
          null,
        overview: item.overview || "",
        tagline: item.tagline || "",
        poster: imageUrl(item.poster_path, "w500"),
        backdrop: imageUrl(item.backdrop_path, "w1280"),
        backdrops,
        releaseDate,
        releaseYear: releaseDate
          ? Number(releaseDate.slice(0, 4)) || null
          : null,
        lastAirDate: item.last_air_date || null,
        status: item.status || null,
        runtime:
          item.runtime ||
          item.episode_run_time?.[0] ||
          null,
        rating:
          typeof item.vote_average === "number"
            ? Number(item.vote_average.toFixed(1))
            : null,
        voteCount: item.vote_count || 0,
        genres: (item.genres || []).map(
          (genre) => genre.name
        ),
        trailer: trailer
          ? {
              name: trailer.name,
              key: trailer.key,
              url: `https://www.youtube.com/watch?v=${encodeURIComponent(
                trailer.key
              )}`,
              embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
                trailer.key
              )}`,
            }
          : null,
      },
    });
  } catch (error) {
    console.error(
      "[ChitroBari TMDB Details API]",
      error
    );

    return response(
      {
        success: false,
        message: "Unable to load TMDB details.",
      },
      500
    );
  }
}
