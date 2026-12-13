
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TMDB_API = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";
const MAX_BACKDROPS = 15;

interface TMDBImage {
  file_path: string;
  width: number;
  height: number;
  vote_average?: number;
  vote_count?: number;
  iso_639_1?: string | null;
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

function jsonResponse(
  data: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control":
        "public, s-maxage=3600, stale-while-revalidate=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function imageUrl(
  path: string | null | undefined,
  size: string
): string | null {
  if (!path || !path.startsWith("/")) {
    return null;
  }

  return `${IMAGE_BASE}/${size}${path}`;
}

function getBestTrailer(videos: TMDBVideo[]) {
  return (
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
    ) ||
    null
  );
}

function getBackdropImages(images: TMDBImage[]) {
  const unique = new Map<string, TMDBImage>();

  for (const image of images) {
    if (!image.file_path || !image.file_path.startsWith("/")) {
      continue;
    }

    if (!unique.has(image.file_path)) {
      unique.set(image.file_path, image);
    }
  }

  return [...unique.values()]
    .sort((a, b) => {
      const ratingDifference =
        (b.vote_average || 0) - (a.vote_average || 0);

      if (ratingDifference !== 0) {
        return ratingDifference;
      }

      return (b.vote_count || 0) - (a.vote_count || 0);
    })
    .slice(0, MAX_BACKDROPS)
    .map((image) => ({
      url: imageUrl(image.file_path, "w1280"),
      width: image.width,
      height: image.height,
    }))
    .filter(
      (
        image
      ): image is {
        url: string;
        width: number;
        height: number;
      } => Boolean(image.url)
    );
}

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.TMDB_API_KEY?.trim();

    if (!apiKey) {
      return jsonResponse(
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
      return jsonResponse(
        {
          success: false,
          message: "Invalid TMDB ID.",
        },
        400
      );
    }

    if (type !== "movie" && type !== "series") {
      return jsonResponse(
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
      const errorText = await tmdbResponse.text();

      console.error("[ChitroBari TMDB Details]", {
        status: tmdbResponse.status,
        error: errorText.slice(0, 500),
      });

      return jsonResponse(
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

    const backdrops = getBackdropImages(
      item.images?.backdrops || []
    );

    const videos = item.videos?.results || [];
    const trailer = getBestTrailer(videos);

    const title =
      item.title ||
      item.name ||
      item.original_title ||
      item.original_name ||
      "";

    const releaseDate =
      item.release_date || item.first_air_date || null;

    const releaseYear = releaseDate
      ? Number(releaseDate.slice(0, 4)) || null
      : null;

    return jsonResponse({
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
        releaseYear,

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

    return jsonResponse(
      {
        success: false,
        message: "Unable to load TMDB details.",
      },
      500
    );
  }
}
