
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TMDB_API = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";

const MAX_QUERY_LENGTH = 150;
const RATE_LIMIT = 20;
const RATE_WINDOW = 60_000;

interface TMDBItem {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview?: string;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  genre_ids?: number[];
  popularity?: number;
}

interface TMDBResponse {
  results?: TMDBItem[];
}

function normalize(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
}

function getYear(item: TMDBItem): number | null {
  const date = item.release_date || item.first_air_date || "";
  const year = Number(date.slice(0, 4));

  return Number.isInteger(year) && year > 1800
    ? year
    : null;
}

function scoreItem(
  item: TMDBItem,
  query: string,
  requestedYear: number | null
): number {
  const wanted = normalize(query);

  const title = normalize(item.title || item.name || "");

  const original = normalize(
    item.original_title || item.original_name || ""
  );

  let score = 0;

  if (title === wanted) {
    score += 150;
  } else if (original === wanted) {
    score += 145;
  } else if (
    title.startsWith(wanted) ||
    original.startsWith(wanted)
  ) {
    score += 65;
  } else if (
    title.includes(wanted) ||
    original.includes(wanted)
  ) {
    score += 35;
  }

  const itemYear = getYear(item);

  if (requestedYear && itemYear) {
    if (requestedYear === itemYear) {
      score += 80;
    } else {
      score -= Math.min(
        Math.abs(requestedYear - itemYear) * 8,
        80
      );
    }
  }

  if (item.poster_path) score += 8;
  if (item.backdrop_path) score += 4;

  return score;
}

function hasTitleMatch(
  item: TMDBItem,
  query: string
): boolean {
  const wanted = normalize(query);

  const title = normalize(item.title || item.name || "");

  const original = normalize(
    item.original_title || item.original_name || ""
  );

  if (!wanted) return false;

  return (
    title === wanted ||
    original === wanted ||
    title.startsWith(wanted) ||
    original.startsWith(wanted) ||
    title.includes(wanted) ||
    original.includes(wanted)
  );
}

function jsonResponse(
  data: Record<string, unknown>,
  status = 200,
  headers: Record<string, string> = {}
) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
}

export async function GET(request: NextRequest) {
  try {
    // 1. Apply rate limiting.
    const rateLimit = await checkRateLimit(
      request.headers,
      "tmdb-poster-search",
      {
        limit: RATE_LIMIT,
        windowMs: RATE_WINDOW,
      }
    );

    if (!rateLimit.allowed) {
      const retryAfter = Math.max(
        1,
        Math.ceil(
          (rateLimit.resetAt - Date.now()) / 1000
        )
      );

      return jsonResponse(
        {
          success: false,
          found: false,
          message:
            "Too many poster requests. Please try again later.",
          retryAfter,
        },
        429,
        {
          "Retry-After": String(retryAfter),
        }
      );
    }

    // 2. Check TMDB API configuration.
    const apiKey = process.env.TMDB_API_KEY?.trim();

    if (!apiKey) {
      console.error(
        "[ChitroBari TMDB] TMDB_API_KEY is not configured."
      );

      return jsonResponse(
        {
          success: false,
          found: false,
          message:
            "Poster search is temporarily unavailable.",
        },
        503
      );
    }

    // 3. Read request parameters.
    const params = request.nextUrl.searchParams;

    const query = (params.get("q") || "").trim();

    const type = params.get("type") || "movie";

    const yearValue = params.get("year") || "";

    // 4. Validate title.
    if (
      query.length < 2 ||
      query.length > MAX_QUERY_LENGTH
    ) {
      return jsonResponse(
        {
          success: false,
          found: false,
          message: "Enter a valid title.",
        },
        400
      );
    }

    // 5. Validate media type.
    if (type !== "movie" && type !== "series") {
      return jsonResponse(
        {
          success: false,
          found: false,
          message: "Invalid media type.",
        },
        400
      );
    }

    // 6. Validate optional release year.
    const requestedYear =
      /^\d{4}$/.test(yearValue)
        ? Number(yearValue)
        : null;

    // 7. Select the correct TMDB endpoint.
    const endpoint =
      type === "series"
        ? "search/tv"
        : "search/movie";

    const searchParams = new URLSearchParams({
      query,
      language: "en-US",
      include_adult: "false",
      page: "1",
    });

    if (
      requestedYear &&
      requestedYear >= 1800 &&
      requestedYear <= new Date().getFullYear() + 10
    ) {
      searchParams.set(
        type === "series"
          ? "first_air_date_year"
          : "year",
        String(requestedYear)
      );
    }

    // 8. Detect TMDB V3 API key or V4 access token.
    const isV4Token = apiKey.startsWith("eyJ");

    if (!isV4Token) {
      searchParams.set("api_key", apiKey);
    }

    // 9. Send request to TMDB.
    const response = await fetch(
      `${TMDB_API}/${endpoint}?${searchParams.toString()}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          ...(isV4Token
            ? {
                Authorization: `Bearer ${apiKey}`,
              }
            : {}),
        },
        signal: AbortSignal.timeout(12000),
        next: {
          revalidate: 3600,
        },
      }
    );

    // 10. Handle TMDB errors.
    if (!response.ok) {
      const errorText = await response.text();

      console.error("[ChitroBari TMDB]", {
        status: response.status,
        error: errorText.slice(0, 500),
      });

      return jsonResponse(
        {
          success: false,
          found: false,
          message:
            "Unable to search TMDB right now. Please try again.",
        },
        502
      );
    }

    // 11. Parse TMDB response.
    const result =
      (await response.json()) as TMDBResponse;

    const items = Array.isArray(result.results)
      ? result.results
      : [];

    if (!items.length) {
      return jsonResponse({
        success: true,
        found: false,
        data: null,
        message: "No TMDB result found.",
      });
    }

    // 12. Filter matching titles.
    const matchingItems = items.filter((item) =>
      hasTitleMatch(item, query)
    );

    if (!matchingItems.length) {
      return jsonResponse({
        success: true,
        found: false,
        data: null,
        message: "No matching title found.",
      });
    }

    // 13. Select the best matching title.
    const selected = [...matchingItems].sort(
      (a, b) =>
        scoreItem(b, query, requestedYear) -
        scoreItem(a, query, requestedYear)
    )[0];

    const selectedTitle =
      selected.title || selected.name || query;

    // 14. Prepare poster and backdrop URLs.
    const poster = selected.poster_path
      ? `${IMAGE_BASE}/w500${selected.poster_path}`
      : null;

    const backdrop = selected.backdrop_path
      ? `${IMAGE_BASE}/w1280${selected.backdrop_path}`
      : null;

    // 15. Return selected media information.
    return jsonResponse({
      success: true,
      found: true,
      data: {
        tmdbId: selected.id,
        title: selectedTitle,
        poster,
        backdrop,
        description: selected.overview || "",
        releaseYear: getYear(selected),

        rating:
          typeof selected.vote_average === "number"
            ? Number(selected.vote_average.toFixed(1))
            : null,

        genreIds: Array.isArray(selected.genre_ids)
          ? selected.genre_ids
          : [],
      },
    });
  } catch (error) {
    // 16. Keep detailed errors in server logs only.
    console.error(
      "[ChitroBari TMDB] Poster API error:",
      error
    );

    return jsonResponse(
      {
        success: false,
        found: false,
        message:
          "Unable to contact the poster service. Please try again later.",
      },
      500
    );
  }
}
