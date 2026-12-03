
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
}

interface TMDBResponse {
  results: TMDBItem[];
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.TMDB_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { success: false, message: "TMDB API key is missing." },
        { status: 503 }
      );
    }

    const params = request.nextUrl.searchParams;
    const query = (params.get("q") || "").trim();
    const type = params.get("type") || "movie";
    const year = params.get("year") || "";

    if (query.length < 2) {
      return NextResponse.json(
        { success: false, message: "Enter a valid title." },
        { status: 400 }
      );
    }

    if (type !== "movie" && type !== "series") {
      return NextResponse.json(
        { success: false, message: "Invalid media type." },
        { status: 400 }
      );
    }

    const endpoint = type === "series" ? "search/tv" : "search/movie";

    const searchParams = new URLSearchParams({
      api_key: apiKey,
      query,
      language: "en-US",
      include_adult: "false",
      page: "1",
    });

    if (/^\d{4}$/.test(year)) {
      searchParams.set(
        type === "series" ? "first_air_date_year" : "year",
        year
      );
    }

    const response = await fetch(
      `${TMDB_API}/${endpoint}?${searchParams.toString()}`,
      {
        signal: AbortSignal.timeout(12000),
        next: { revalidate: 3600 },
      }
    );

    if (!response.ok) {
      console.error("TMDB response:", response.status);

      return NextResponse.json(
        { success: false, message: "TMDB search failed." },
        { status: 502 }
      );
    }

    const result = (await response.json()) as TMDBResponse;
    const items = result.results || [];

    if (!items.length) {
      return NextResponse.json({
        success: true,
        found: false,
        data: null,
      });
    }

    const wanted = normalize(query);

    const selected =
      items.find((item) => {
        const title = item.title || item.name || "";
        const original =
          item.original_title || item.original_name || "";

        return (
          normalize(title) === wanted ||
          normalize(original) === wanted
        );
      }) || items[0];

    const date =
      selected.release_date || selected.first_air_date || "";

    return NextResponse.json({
      success: true,
      found: true,
      data: {
        tmdbId: selected.id,
        title: selected.title || selected.name || query,
        poster: selected.poster_path
          ? `${IMAGE_BASE}/w500${selected.poster_path}`
          : null,
        backdrop: selected.backdrop_path
          ? `${IMAGE_BASE}/w1280${selected.backdrop_path}`
          : null,
        description: selected.overview || "",
        releaseYear: date
          ? Number(date.slice(0, 4)) || null
          : null,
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
      { success: false, message: "Unable to contact TMDB." },
      { status: 500 }
    );
  }
}
