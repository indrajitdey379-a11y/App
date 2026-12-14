
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TMDB_API = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";

const MAX_BACKDROPS = 15;
const MAX_CAST = 16;
const MAX_CREW = 10;
const MAX_SIMILAR = 12;

type MediaType = "movie" | "series";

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

interface TMDBGenre {
  id: number;
  name: string;
}

interface TMDBLanguage {
  iso_639_1: string;
  english_name: string;
  name: string;
}

interface TMDBCastMember {
  id: number;
  name: string;
  original_name?: string;
  character?: string;
  profile_path?: string | null;
  known_for_department?: string;
  order?: number;
}

interface TMDBCrewMember {
  id: number;
  name: string;
  original_name?: string;
  job?: string;
  department?: string;
  profile_path?: string | null;
}

interface TMDBSimilarItem {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  vote_count?: number;
  overview?: string;
  genre_ids?: number[];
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

  genres?: TMDBGenre[];

  spoken_languages?: TMDBLanguage[];
  original_language?: string;

  production_countries?: Array<{
    iso_3166_1: string;
    name: string;
  }>;

  images?: {
    backdrops?: TMDBImage[];
    posters?: TMDBImage[];
  };

  videos?: {
    results?: TMDBVideo[];
  };

  credits?: {
    cast?: TMDBCastMember[];
    crew?: TMDBCrewMember[];
  };

  similar?: {
    results?: TMDBSimilarItem[];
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
    if (
      !image.file_path ||
      !image.file_path.startsWith("/")
    ) {
      continue;
    }

    if (!unique.has(image.file_path)) {
      unique.set(image.file_path, image);
    }
  }

  return [...unique.values()]
    .sort((a, b) => {
      const ratingDifference =
        (b.vote_average || 0) -
        (a.vote_average || 0);

      if (ratingDifference !== 0) {
        return ratingDifference;
      }

      return (
        (b.vote_count || 0) -
        (a.vote_count || 0)
      );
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

function getCast(cast: TMDBCastMember[]) {
  return cast
    .filter((person) => person.id && person.name)
    .sort(
      (a, b) =>
        (a.order ?? 999) - (b.order ?? 999)
    )
    .slice(0, MAX_CAST)
    .map((person) => ({
      id: person.id,
      name: person.name,
      originalName:
        person.original_name || person.name,
      character: person.character || "",
      department:
        person.known_for_department || "Acting",
      profile: imageUrl(
        person.profile_path,
        "w342"
      ),
    }));
}

function getCrew(crew: TMDBCrewMember[]) {
  const importantJobs = [
    "Director",
    "Writer",
    "Screenplay",
    "Story",
    "Producer",
    "Executive Producer",
    "Director of Photography",
    "Original Music Composer",
  ];

  const selected = crew
    .filter(
      (person) =>
        person.id &&
        person.name &&
        importantJobs.includes(person.job || "")
    )
    .sort((a, b) => {
      const first = importantJobs.indexOf(
        a.job || ""
      );

      const second = importantJobs.indexOf(
        b.job || ""
      );

      return first - second;
    });

  const unique = new Map<
    string,
    TMDBCrewMember
  >();

  for (const person of selected) {
    const key = `${person.id}-${person.job}`;

    if (!unique.has(key)) {
      unique.set(key, person);
    }
  }

  return [...unique.values()]
    .slice(0, MAX_CREW)
    .map((person) => ({
      id: person.id,
      name: person.name,
      job: person.job || "Crew",
      department:
        person.department || "Crew",
      profile: imageUrl(
        person.profile_path,
        "w342"
      ),
    }));
}

function getSimilar(
  items: TMDBSimilarItem[],
  currentId: number
) {
  const unique = new Map<
    number,
    TMDBSimilarItem
  >();

  for (const item of items) {
    if (
      !item.id ||
      item.id === currentId ||
      !item.poster_path
    ) {
      continue;
    }

    if (!unique.has(item.id)) {
      unique.set(item.id, item);
    }
  }

  return [...unique.values()]
    .sort(
      (a, b) =>
        (b.vote_count || 0) -
        (a.vote_count || 0)
    )
    .slice(0, MAX_SIMILAR)
    .map((item) => {
      const releaseDate =
        item.release_date ||
        item.first_air_date ||
        null;

      const releaseYear = releaseDate
        ? Number(releaseDate.slice(0, 4)) || null
        : null;

      return {
        id: item.id,
        title:
          item.title ||
          item.name ||
          item.original_title ||
          item.original_name ||
          "Untitled",
        releaseYear,
        poster: imageUrl(
          item.poster_path,
          "w342"
        ),
        backdrop: imageUrl(
          item.backdrop_path,
          "w780"
        ),
        rating:
          typeof item.vote_average === "number"
            ? Number(item.vote_average.toFixed(1))
            : null,
        overview: item.overview || "",
      };
    });
}

function getLanguages(languages: TMDBLanguage[]) {
  const unique = new Map<
    string,
    {
      code: string;
      name: string;
      nativeName: string;
    }
  >();

  for (const language of languages) {
    if (!language.iso_639_1) continue;

    unique.set(language.iso_639_1, {
      code: language.iso_639_1,
      name:
        language.english_name ||
        language.name ||
        language.iso_639_1,
      nativeName:
        language.name ||
        language.english_name ||
        language.iso_639_1,
    });
  }

  return [...unique.values()];
}

function getCountries(
  countries: TMDBDetails["production_countries"]
) {
  if (!Array.isArray(countries)) {
    return [];
  }

  return countries
    .filter((country) => country.name)
    .map((country) => ({
      code: country.iso_3166_1,
      name: country.name,
    }));
}

export async function GET(
  request: NextRequest
) {
  try {
    const apiKey =
      process.env.TMDB_API_KEY?.trim();

    if (!apiKey) {
      return jsonResponse(
        {
          success: false,
          message:
            "TMDB API key is not configured.",
        },
        503
      );
    }

    const params =
      request.nextUrl.searchParams;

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

    if (
      type !== "movie" &&
      type !== "series"
    ) {
      return jsonResponse(
        {
          success: false,
          message: "Invalid media type.",
        },
        400
      );
    }

    const endpoint =
      type === "series" ? "tv" : "movie";

    const isV4Token = apiKey.startsWith("eyJ");

    const url = new URL(
      `${TMDB_API}/${endpoint}/${idValue}`
    );

    url.searchParams.set(
      "append_to_response",
      "images,videos,credits,similar"
    );

    url.searchParams.set(
      "include_image_language",
      "en,null"
    );

    if (!isV4Token) {
      url.searchParams.set("api_key", apiKey);
    }

    const tmdbResponse = await fetch(
      url.toString(),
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
        signal: AbortSignal.timeout(20000),
        next: {
          revalidate: 3600,
        },
      }
    );

    if (!tmdbResponse.ok) {
      const errorText =
        await tmdbResponse.text();

      console.error(
        "[ChitroBari TMDB Details]",
        {
          status: tmdbResponse.status,
          error: errorText.slice(0, 500),
        }
      );

      return jsonResponse(
        {
          success: false,
          message:
            tmdbResponse.status === 404
              ? "TMDB title not found."
              : "TMDB details request failed.",
        },
        tmdbResponse.status === 404
          ? 404
          : 502
      );
    }

    const item =
      (await tmdbResponse.json()) as TMDBDetails;

    const backdrops = getBackdropImages(
      item.images?.backdrops || []
    );

    const videos =
      item.videos?.results || [];

    const trailer = getBestTrailer(videos);

    const title =
      item.title ||
      item.name ||
      item.original_title ||
      item.original_name ||
      "";

    const releaseDate =
      item.release_date ||
      item.first_air_date ||
      null;

    const releaseYear = releaseDate
      ? Number(releaseDate.slice(0, 4)) || null
      : null;

    const cast = getCast(
      item.credits?.cast || []
    );

    const crew = getCrew(
      item.credits?.crew || []
    );

    const similar = getSimilar(
      item.similar?.results || [],
      item.id
    );

    const spokenLanguages = getLanguages(
      item.spoken_languages || []
    );

    const countries = getCountries(
      item.production_countries
    );

    const originalLanguage =
      item.original_language || null;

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

        poster: imageUrl(
          item.poster_path,
          "w500"
        ),

        backdrop: imageUrl(
          item.backdrop_path,
          "w1280"
        ),

        backdrops,

        releaseDate,
        releaseYear,

        lastAirDate:
          item.last_air_date || null,

        status: item.status || null,

        runtime:
          item.runtime ||
          item.episode_run_time?.[0] ||
          null,

        rating:
          typeof item.vote_average === "number"
            ? Number(
                item.vote_average.toFixed(1)
              )
            : null,

        voteCount: item.vote_count || 0,

        genres: (item.genres || []).map(
          (genre) => genre.name
        ),

        trailer: trailer
          ? {
              name: trailer.name,
              key: trailer.key,
              url:
                "https://www.youtube.com/watch?v=" +
                encodeURIComponent(trailer.key),
              embedUrl:
                "https://www.youtube-nocookie.com/embed/" +
                encodeURIComponent(trailer.key),
            }
          : null,

        // New: Cast information
        cast,

        // New: Crew information
        crew,

        // New: Similar movies or series
        similar,

        // New: TMDB language information
        spokenLanguages,

        originalLanguage,

        // New: Production country information
        productionCountries: countries,

        // Important: TMDB does not confirm
        // the actual audio/subtitle tracks
        // inside your Telegram files.
        audioSubtitleNote:
          "TMDB language information describes the title. Actual audio and subtitle tracks must be supplied by the ChitroBari file catalogue.",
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
        message:
          "Unable to load TMDB details.",
      },
      500
    );
  }
}
