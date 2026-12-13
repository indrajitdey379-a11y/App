
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TMDB_API = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";

const MAX_QUERY_LENGTH = 150;
const RATE_LIMIT = 120;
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

function words(value: string): string[] {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function getYear(item: TMDBItem): number | null {
  const date = item.release_date || item.first_air_date || "";
  const year = Number(date.slice(0, 4));

  return Number.isInteger(year) && year > 1800
    ? year
    : null;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  let previous = Array.from(
    { length: b.length + 1 },
    (_, i) => i
  );

  for (let i = 1; i <= a.length; i++) {
    const current = [i];

    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;

      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + cost
      );
    }

    previous = current;
  }

  return previous[b.length];
}

function similarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;

  const distance = levenshtein(a, b);

  return 1 - distance / Math.max(a.length, b.length);
}

function tokenSimilarity(a: string, b: string): number {
  const first = words(a);
  const second = words(b);

  if (!first.length || !second.length) return 0;

  const matched = first.filter((word) =>
    second.some(
      (other) =>
        word === other ||
        (Math.min(word.length, other.length) >= 4 &&
          similarity(word, other) >= 0.75)
    )
  ).length;

  return matched / Math.max(first.length, second.length);
}

function titleScore(
  candidate: string,
  query: string
): number {
  const wanted = normalize(query);
  const actual = normalize(candidate);

  if (!wanted || !actual) return 0;

  if (actual === wanted) return 150;

  if (actual.startsWith(wanted) || wanted.startsWith(actual)) {
    return 105;
  }

  if (actual.includes(wanted) || wanted.includes(actual)) {
    return 90;
  }

  const charScore = similarity(actual, wanted);
  const wordScore = tokenSimilarity(candidate, query);

  const combined = Math.max(
    charScore,
    wordScore * 0.92,
    charScore * 0.65 + wordScore * 0.35
  );

  return combined * 100;
}

function scoreItem(
  item: TMDBItem,
  query: string,
  requestedYear: number | null
): number {
  const title = item.title || item.name || "";
  const original =
    item.original_title || item.original_name || "";

  let score = Math.max(
    titleScore(title, query),
    titleScore(original, query)
  );

  const itemYear = getYear(item);

  if (requestedYear && itemYear) {
    if (requestedYear === itemYear) {
      score += 30;
    } else {
      score -= Math.min(
        Math.abs(requestedYear - itemYear) * 5,
        50
      );
    }
  }

  if (item.poster_path) score += 5;
  if (item.backdrop_path) score += 2;

  return score;
}

function isAcceptableMatch(
  item: TMDBItem,
  query: string
): boolean {
  const title = item.title || item.name || "";
  const original =
    item.original_title || item.original_name || "";

  const best = Math.max(
    titleScore(title, query),
    titleScore(original, query)
  );

  // Exact, partial or sufficiently close spelling match.
  if (best >= 65) return true;

  // Avoid accepting extremely short ambiguous queries.
  return false;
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
    const apiKey = process.env.TMDB_API_KEY?.trim();

    if (!apiKey) {
      return jsonResponse(
        {
          success: false,
          found: false,
          message: "TMDB API key is not configured.",
        },
        503
      );
    }

    const params = request.nextUrl.searchParams;
    const query = (params.get("q") || "").trim();
    const type = params.get("type") || "movie";
    const yearValue = params.get("year") || "";

    if (query.length < 2 || query.length > MAX_QUERY_LENGTH) {
      return jsonResponse(
        {
          success: false,
          found: false,
          message: "Enter a valid title.",
        },
        400
      );
    }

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

    const requestedYear =
      /^\d{4}$/.test(yearValue) ? Number(yearValue) : null;

    const endpoint =
      type === "series" ? "search/tv" : "search/movie";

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
        type === "series" ? "first_air_date_year" : "year",
        String(requestedYear)
      );
    }

    const isV4Token = apiKey.startsWith("eyJ");

    if (!isV4Token) {
      searchParams.set("api_key", apiKey);
    }

    const response = await fetch(
      `${TMDB_API}/${endpoint}?${searchParams.toString()}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          ...(isV4Token
            ? { Authorization: `Bearer ${apiKey}` }
            : {}),
        },
        signal: AbortSignal.timeout(12000),
        next: { revalidate: 3600 },
      }
    );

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
          message: "Unable to search TMDB right now.",
        },
        502
      );
    }

    const result = (await response.json()) as TMDBResponse;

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

    const matchingItems = items
      .filter((item) => isAcceptableMatch(item, query))
      .sort(
        (a, b) =>
          scoreItem(b, query, requestedYear) -
          scoreItem(a, query, requestedYear)
      );

    if (!matchingItems.length) {
      return jsonResponse({
        success: true,
        found: false,
        data: null,
        message: "No sufficiently close title found.",
      });
    }

    const selected = matchingItems[0];
    const selectedTitle =
      selected.title || selected.name || query;

    const poster = selected.poster_path
      ? `${IMAGE_BASE}/w500${selected.poster_path}`
      : null;

    const backdrop = selected.backdrop_path
      ? `${IMAGE_BASE}/w1280${selected.backdrop_path}`
      : null;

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
    console.error("[ChitroBari TMDB] Poster API error:", error);

    return jsonResponse(
      {
        success: false,
        found: false,
        message: "Unable to contact the poster service.",
      },
      500
    );
  }
}
