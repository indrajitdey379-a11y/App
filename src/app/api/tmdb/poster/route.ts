
import { NextRequest, NextResponse } from "next/server";

const TMDB_API = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";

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

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.TMDB_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          found: false,
          message: "TMDB_API_KEY is missing in environment variables.",
        },
        { status: 503 }
      );
    }

    const params = request.nextUrl.searchParams;

    const query = (params.get("q") || "").trim();
    const type = params.get("type") || "movie";
    const yearValue = params.get("year") || "";

    if (query.length < 2 || query.length > 150) {
      return NextResponse.json(
        {
          success: false,
          found: false,
          message: "Enter a valid title.",
        },
        { status: 400 }
      );
    }

    if (type !== "movie" && type !== "series") {
      return NextResponse.json(
        {
          success: false,
          found: false,
          message: "Invalid media type.",
        },
        { status: 400 }
      );
    }

    const requestedYear = /^\d{4}$/.test(yearValue)
      ? Number(yearValue)
      : null;

    const endpoint =
      type === "series" ? "search/tv" : "search/movie";

    const searchParams = new URLSearchParams({
      query,
      language: "en-US",
      include_adult: "false",
      page: "1",
    });

    if (requestedYear) {
      searchParams.set(
        type === "series"
          ? "first_air_date_year"
          : "year",
        String(requestedYear)
      );
    }

    // V4 Read Access Token সাধারণত JWT format-এ থাকে।
    // V3 API Key হলে api_key query parameter ব্যবহার হবে।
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
            ? {
                Authorization: `Bearer ${apiKey}`,
              }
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

      return NextResponse.json(
        {
          success: false,
          found: false,
          message: `TMDB search failed (${response.status}).`,
        },
        { status: 502 }
      );
    }

    const result = (await response.json()) as TMDBResponse;

    const items = Array.isArray(result.results)
      ? result.results
      : [];

    if (!items.length) {
      return NextResponse.json({
        success: true,
        found: false,
        data: null,
        message: "No TMDB result found.",
      });
    }

    // ভুল নামের কাছাকাছি ফলাফল বাদ দেওয়া।
    const matchingItems = items.filter((item) =>
      hasTitleMatch(item, query)
    );

    if (!matchingItems.length) {
      return NextResponse.json({
        success: true,
        found: false,
        data: null,
        message: "No matching title found.",
      });
    }

    // সঠিক নাম এবং বছর অনুযায়ী সেরা ফলাফল নির্বাচন।
    const selected = [...matchingItems].sort(
      (a, b) =>
        scoreItem(b, query, requestedYear) -
        scoreItem(a, query, requestedYear)
    )[0];

    const selectedTitle =
      selected.title || selected.name || query;

    return NextResponse.json({
      success: true,
      found: true,
      data: {
        tmdbId: selected.id,
        title: selectedTitle,

        poster: selected.poster_path
          ? `${IMAGE_BASE}/w500${selected.poster_path}`
          : null,

        backdrop: selected.backdrop_path
          ? `${IMAGE_BASE}/w1280${selected.backdrop_path}`
          : null,

        description: selected.overview || "",

        releaseYear: getYear(selected),

        rating:
          typeof selected.vote_average === "number"
            ? Number(selected.vote_average.toFixed(1))
            : null,

        genreIds: selected.genre_ids || [],
      },
    });
  } catch (error) {
    console.error("[ChitroBari TMDB]", error);

    return NextResponse.json(
      {
        success: false,
        found: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to contact TMDB.",
      },
      { status: 500 }
    );
  }
}
