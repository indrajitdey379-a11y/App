
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TMDB_API = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";

const MAX_QUERY_LENGTH = 150;
const MAX_SEARCH_VARIANTS = 7;
const MAX_PAGES_PER_QUERY = 2;
const MAX_ALTERNATIVES = 5;
const REQUEST_TIMEOUT = 12000;

type MediaType = "movie" | "series";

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
  vote_count?: number;
  genre_ids?: number[];
  popularity?: number;
  original_language?: string;
}

interface TMDBResponse {
  results?: TMDBItem[];
  total_pages?: number;
}

interface SearchCandidate {
  item: TMDBItem;
  score: number;
  matchedTitle: string;
  matchedOriginalTitle: string;
  matchedYear: number | null;
}

interface CleanedQuery {
  original: string;
  title: string;
  year: number | null;
  tokens: string[];
}

/* -------------------------------------------------------
   NOISE WORDS
------------------------------------------------------- */

const NOISE_WORDS = new Set([
  "cc",
  "movie",
  "movies",
  "film",
  "films",
  "watch",
  "online",
  "download",
  "downloads",
  "stream",
  "streaming",
  "poster",
  "posters",
  "web",
  "dl",
  "webrip",
  "webdl",
  "bluray",
  "brrip",
  "hdrip",
  "dvdrip",
  "hdtv",
  "hdcam",
  "camrip",
  "hd",
  "uhd",
  "4k",
  "8k",
  "480p",
  "720p",
  "1080p",
  "2160p",
  "x264",
  "x265",
  "h264",
  "h265",
  "hevc",
  "avc",
  "aac",
  "dts",
  "hdr",
  "hdr10",
  "dolby",
  "atmos",
  "hindi",
  "english",
  "tamil",
  "telugu",
  "bengali",
  "bangla",
  "dual",
  "audio",
  "multi",
  "subtitles",
  "subtitle",
  "sub",
  "dubbed",
  "dub",
  "season",
  "episode",
  "episodes",
  "complete",
  "collection",
  "official",
  "telegram",
  "tutflix",
  "org",
  "rip",
  "proper",
  "repack",
  "extended",
  "uncut",
  "remastered",
  "sample",
]);

const RELEASE_PATTERNS = [
  /\b\d{3,4}p\b/gi,
  /\b\d{1,2}\.\d\b/gi,
  /\b(?:web[-_. ]?dl|web[-_. ]?rip|blu[-_. ]?ray|brrip|hdrip|dvdrip|hdtv)\b/gi,
  /\b(?:x264|x265|h264|h265|hevc|avc|aac|dts)\b/gi,
  /\b(?:proper|repack|remastered|extended|uncut)\b/gi,
];

/* -------------------------------------------------------
   TEXT NORMALIZATION
------------------------------------------------------- */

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

function removeLeadingSerial(value: string): string {
  let result = value.trim();

  // Examples: 0007 Movie, 08 - Movie, 001_Movie.
  // A plain four-digit year/title is not removed.
  result = result.replace(
    /^\s*\d{1,6}\s*(?:[-_.:)]\s*|\s+(?=\D))/u,
    ""
  );

  return result.trim();
}

function extractYear(value: string): {
  title: string;
  year: number | null;
} {
  const matches = [
    ...value.matchAll(/\b(18\d{2}|19\d{2}|20\d{2}|21\d{2})\b/g),
  ];

  if (!matches.length) {
    return { title: value, year: null };
  }

  const match = matches[0];
  const year = Number(match[0]);

  return {
    title: value
      .replace(match[0], " ")
      .replace(/\s+/g, " ")
      .trim(),
    year,
  };
}

function cleanQuery(value: string): CleanedQuery {
  const withoutSerial = removeLeadingSerial(value);
  const extracted = extractYear(withoutSerial);

  let cleaned = extracted.title;

  for (const pattern of RELEASE_PATTERNS) {
    cleaned = cleaned.replace(pattern, " ");
  }

  // Remove common release tags inside brackets.
  cleaned = cleaned.replace(
    /\[[^\]]*(?:480p|720p|1080p|2160p|web[-_. ]?dl|bluray|x264|x265)[^\]]*\]/gi,
    " "
  );

  const tokens = words(cleaned).filter(
    (word) => !NOISE_WORDS.has(word)
  );

  return {
    original: value.trim(),
    title: tokens.join(" ").trim(),
    year: extracted.year,
    tokens,
  };
}

/* -------------------------------------------------------
   SEARCH VARIANTS
------------------------------------------------------- */

function buildSearchVariants(
  rawQuery: string,
  cleaned: CleanedQuery
): string[] {
  const variants: string[] = [];

  const add = (value: string) => {
    const cleanedValue = value
      .replace(/[._-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (
      cleanedValue.length >= 2 &&
      !variants.some(
        (existing) =>
          normalize(existing) === normalize(cleanedValue)
      )
    ) {
      variants.push(cleanedValue);
    }
  };

  // First try the original query.
  add(removeLeadingSerial(rawQuery));

  // Then try the clean title.
  add(cleaned.title);

  // Try title without the year.
  const extracted = extractYear(removeLeadingSerial(rawQuery));
  add(extracted.title);

  // Try meaningful title tokens.
  if (cleaned.tokens.length > 1) {
    add(cleaned.tokens.slice(0, 4).join(" "));
    add(cleaned.tokens.slice(0, 3).join(" "));

    // Individual words can recover a result when the
    // full title contains extra uploader/source text.
    for (const token of cleaned.tokens) {
      if (token.length >= 4) add(token);
    }
  }

  // Typo recovery for a single-word or last-word query.
  // Example: "Housefulll" -> "Housefull".
  if (cleaned.tokens.length === 1) {
    const token = cleaned.tokens[0];

    if (token.length >= 6) {
      add(token.slice(0, -1));
    }

    if (token.length >= 8) {
      add(token.slice(0, -2));
    }
  } else if (cleaned.tokens.length >= 2) {
    const last = cleaned.tokens[cleaned.tokens.length - 1];

    if (last.length >= 6) {
      add([
        ...cleaned.tokens.slice(0, -1),
        last.slice(0, -1),
      ].join(" "));
    }
  }

  return variants.slice(0, MAX_SEARCH_VARIANTS);
}

/* -------------------------------------------------------
   YEAR
------------------------------------------------------- */

function getYear(item: TMDBItem): number | null {
  const date = item.release_date || item.first_air_date || "";
  const year = Number(date.slice(0, 4));

  return Number.isInteger(year) && year > 1800
    ? year
    : null;
}

function getTitle(item: TMDBItem): string {
  return (
    item.title ||
    item.name ||
    item.original_title ||
    item.original_name ||
    ""
  );
}

function getOriginalTitle(item: TMDBItem): string {
  return (
    item.original_title ||
    item.original_name ||
    item.title ||
    item.name ||
    ""
  );
}

/* -------------------------------------------------------
   STRING DISTANCE
------------------------------------------------------- */

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  let previous = Array.from(
    { length: b.length + 1 },
    (_, index) => index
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

  return (
    1 -
    levenshtein(a, b) / Math.max(a.length, b.length)
  );
}

/* -------------------------------------------------------
   TOKEN MATCHING
------------------------------------------------------- */

function tokenSimilarity(a: string, b: string): number {
  const first = words(a);
  const second = words(b);

  if (!first.length || !second.length) return 0;

  const matched = first.filter((word) =>
    second.some((other) => {
      if (word === other) return true;

      const shortest = Math.min(word.length, other.length);

      return (
        shortest >= 4 &&
        similarity(word, other) >= 0.68
      );
    })
  ).length;

  return matched / Math.max(first.length, second.length);
}

function tokenCoverage(a: string, b: string): number {
  const first = words(a);
  const second = words(b);

  if (!first.length || !second.length) return 0;

  const matched = second.filter((word) =>
    first.some(
      (other) =>
        other === word ||
        (
          Math.min(other.length, word.length) >= 4 &&
          similarity(other, word) >= 0.68
        )
    )
  ).length;

  return matched / second.length;
}

/* -------------------------------------------------------
   TITLE MATCH SCORING
------------------------------------------------------- */

function titleScore(
  candidate: string,
  query: string
): number {
  const wanted = normalize(query);
  const actual = normalize(candidate);

  if (!wanted || !actual) return 0;

  if (actual === wanted) return 180;

  if (actual.startsWith(wanted)) return 145;

  if (wanted.startsWith(actual)) return 125;

  if (actual.includes(wanted)) return 135;

  if (wanted.includes(actual)) return 115;

  const charScore = similarity(actual, wanted);
  const wordScore = tokenSimilarity(candidate, query);
  const coverage = tokenCoverage(candidate, query);

  return Math.max(
    charScore * 100,
    wordScore * 105,
    coverage * 95,
    charScore * 45 + wordScore * 40 + coverage * 20
  );
}

function calculateTitleScore(
  item: TMDBItem,
  query: string
): number {
  const title = getTitle(item);
  const original = getOriginalTitle(item);

  const normalScore = titleScore(title, query);
  const originalScore = titleScore(original, query);

  return Math.max(
    normalScore,
    originalScore * 0.98
  );
}

/* -------------------------------------------------------
   CANDIDATE SCORING
------------------------------------------------------- */

function scoreItem(
  item: TMDBItem,
  query: string,
  requestedYear: number | null
): number {
  let score = calculateTitleScore(item, query);

  const itemYear = getYear(item);

  if (requestedYear && itemYear) {
    const difference = Math.abs(requestedYear - itemYear);

    if (difference === 0) {
      score += 24;
    } else if (difference === 1) {
      score += 5;
    } else {
      score -= Math.min(difference * 2, 15);
    }
  }

  if (item.poster_path) score += 5;
  if (item.backdrop_path) score += 2;

  if (typeof item.vote_average === "number") {
    score += Math.min(item.vote_average / 5, 2);
  }

  if (typeof item.popularity === "number") {
    score += Math.min(item.popularity / 100, 2);
  }

  if (typeof item.vote_count === "number") {
    score += Math.min(Math.log10(item.vote_count + 1), 2);
  }

  return score;
}

function matchQuality(
  item: TMDBItem,
  query: string
): "exact" | "close" | "nearest" {
  const score = calculateTitleScore(item, query);

  if (score >= 145) return "exact";
  if (score >= 85) return "close";

  return "nearest";
}

/* -------------------------------------------------------
   TMDB REQUEST
------------------------------------------------------- */

async function searchTMDB(
  endpoint: string,
  query: string,
  apiKey: string,
  isV4Token: boolean,
  page: number
): Promise<TMDBItem[]> {
  const params = new URLSearchParams({
    query,
    language: "en-US",
    include_adult: "false",
    page: String(page),
  });

  if (!isV4Token) {
    params.set("api_key", apiKey);
  }

  const response = await fetch(
    `${TMDB_API}/${endpoint}?${params.toString()}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        ...(isV4Token
          ? { Authorization: `Bearer ${apiKey}` }
          : {}),
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT),
      next: { revalidate: 1800 },
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error("[ChitroBari TMDB Search]", {
      status: response.status,
      query,
      page,
      error: errorText.slice(0, 300),
    });

    return [];
  }

  const result = (await response.json()) as TMDBResponse;

  return Array.isArray(result.results)
    ? result.results
    : [];
}

/* -------------------------------------------------------
   SEARCH ALL VARIANTS
------------------------------------------------------- */

async function collectCandidates(
  variants: string[],
  endpoint: string,
  apiKey: string,
  isV4Token: boolean
): Promise<TMDBItem[]> {
  const collected = new Map<number, TMDBItem>();

  const jobs = variants.flatMap((variant) =>
    Array.from(
      { length: MAX_PAGES_PER_QUERY },
      (_, index) => ({
        query: variant,
        page: index + 1,
      })
    )
  );

  // Run searches concurrently to reduce waiting time.
  const results = await Promise.allSettled(
    jobs.map((job) =>
      searchTMDB(
        endpoint,
        job.query,
        apiKey,
        isV4Token,
        job.page
      )
    )
  );

  for (const result of results) {
    if (result.status !== "fulfilled") continue;

    for (const item of result.value) {
      if (item && typeof item.id === "number") {
        collected.set(item.id, item);
      }
    }
  }

  return [...collected.values()];
}

/* -------------------------------------------------------
   RESPONSE
------------------------------------------------------- */

function jsonResponse(
  data: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function createAlternative(candidate: SearchCandidate) {
  const item = candidate.item;

  return {
    tmdbId: item.id,
    title: getTitle(item),
    originalTitle: getOriginalTitle(item),
    releaseYear: candidate.matchedYear,
    rating:
      typeof item.vote_average === "number"
        ? Number(item.vote_average.toFixed(1))
        : null,
    poster: item.poster_path
      ? `${IMAGE_BASE}/w342${item.poster_path}`
      : null,
    matchScore: Math.round(candidate.score),
  };
}

/* -------------------------------------------------------
   MAIN GET ROUTE
------------------------------------------------------- */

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

    const rawQuery = (params.get("q") || "").trim();
    const type = params.get("type") || "movie";
    const yearValue = params.get("year") || "";

    if (
      rawQuery.length < 2 ||
      rawQuery.length > MAX_QUERY_LENGTH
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

    const mediaType = type as MediaType;

    const cleaned = cleanQuery(rawQuery);

    if (cleaned.title.length < 2) {
      return jsonResponse({
        success: true,
        found: false,
        data: null,
        message: "Could not identify a usable title.",
      });
    }

    const yearFromParameter =
      /^\d{4}$/.test(yearValue)
        ? Number(yearValue)
        : null;

    const requestedYear =
      yearFromParameter ||
      cleaned.year;

    const validYear =
      requestedYear &&
      requestedYear >= 1800 &&
      requestedYear <= new Date().getFullYear() + 10
        ? requestedYear
        : null;

    const endpoint =
      mediaType === "series"
        ? "search/tv"
        : "search/movie";

    const isV4Token = apiKey.startsWith("eyJ");

    const searchVariants = buildSearchVariants(
      rawQuery,
      cleaned
    );

    console.info("[ChitroBari TMDB]", {
      type: mediaType,
      originalQuery: rawQuery,
      cleanedQuery: cleaned.title,
      year: validYear,
      variants: searchVariants,
    });

    const items = await collectCandidates(
      searchVariants,
      endpoint,
      apiKey,
      isV4Token
    );

    if (!items.length) {
      return jsonResponse({
        success: true,
        found: false,
        data: null,
        alternatives: [],
        message:
          "No TMDB results were returned. Try another spelling.",
      });
    }

    // Score against the cleaned title, not the release tags.
    const matchingItems: SearchCandidate[] = items
      .map((item) => ({
        item,
        score: scoreItem(
          item,
          cleaned.title,
          validYear
        ),
        matchedTitle: getTitle(item),
        matchedOriginalTitle: getOriginalTitle(item),
        matchedYear: getYear(item),
      }))
      .sort((a, b) => b.score - a.score);

    const selected = matchingItems[0];

    if (!selected) {
      return jsonResponse({
        success: true,
        found: false,
        data: null,
        alternatives: [],
        message: "No matching title found.",
      });
    }

    const selectedItem = selected.item;
    const selectedTitle = getTitle(selectedItem);

    const poster = selectedItem.poster_path
      ? `${IMAGE_BASE}/w500${selectedItem.poster_path}`
      : null;

    const backdrop = selectedItem.backdrop_path
      ? `${IMAGE_BASE}/w1280${selectedItem.backdrop_path}`
      : null;

    const alternatives = matchingItems
      .slice(1, MAX_ALTERNATIVES + 1)
      .map(createAlternative);

    const quality = matchQuality(
      selectedItem,
      cleaned.title
    );

    return jsonResponse({
      success: true,
      found: true,

      // Exact or closest available TMDB result.
      data: {
        tmdbId: selectedItem.id,
        title: selectedTitle,
        originalTitle: getOriginalTitle(selectedItem),
        poster,
        backdrop,
        description: selectedItem.overview || "",
        releaseYear: getYear(selectedItem),
        rating:
          typeof selectedItem.vote_average === "number"
            ? Number(selectedItem.vote_average.toFixed(1))
            : null,
        voteCount:
          typeof selectedItem.vote_count === "number"
            ? selectedItem.vote_count
            : 0,
        genreIds: Array.isArray(selectedItem.genre_ids)
          ? selectedItem.genre_ids
          : [],
        originalLanguage:
          selectedItem.original_language || null,

        matchQuality: quality,
        matchScore: Math.round(selected.score),
        requestedTitle: rawQuery,
        cleanedTitle: cleaned.title,
      },

      // Other close matches are returned for future UI use.
      alternatives,

      search: {
        mediaType,
        requestedYear: validYear,
        variantsUsed: searchVariants,
        candidatesChecked: items.length,
        resultType: quality,
      },

      message:
        quality === "exact"
          ? "Exact or very close TMDB title found."
          : quality === "close"
            ? "A close TMDB title match was found."
            : "Exact title not found. Showing the nearest available TMDB result.",
    });
  } catch (error) {
    console.error(
      "[ChitroBari TMDB] Poster API error:",
      error
    );

    return jsonResponse(
      {
        success: false,
        found: false,
        message: "Unable to contact the TMDB service.",
      },
      500
    );
  }
}
