
/**
 * ChitroBari Media Filename Parser
 *
 * Extracts movie and series metadata from Telegram file names.
 * Supports common release naming patterns.
 */

export type ParsedMediaType = "movie" | "series" | "unknown";

export interface ParsedFileMetadata {
  originalName: string;
  cleanName: string;
  title: string;
  type: ParsedMediaType;

  year: number | null;

  season: number | null;
  episode: number | null;
  episodeTitle: string | null;

  resolution: string | null;
  quality: string | null;
  source: string | null;
  codec: string | null;
  audio: string | null;
  language: string | null;

  extension: string | null;

  isSeries: boolean;
  isMovie: boolean;
}

const VIDEO_EXTENSIONS = [
  "mkv",
  "mp4",
  "avi",
  "mov",
  "wmv",
  "webm",
  "m4v",
  "ts",
  "mpeg",
  "mpg",
];

const RESOLUTION_PATTERNS = [
  /\b2160p\b/i,
  /\b1440p\b/i,
  /\b1080p\b/i,
  /\b720p\b/i,
  /\b576p\b/i,
  /\b480p\b/i,
  /\b360p\b/i,
  /\b4k\b/i,
  /\b8k\b/i,
];

const SOURCE_PATTERNS = [
  /\bWEB[\s._-]*DL\b/i,
  /\bWEB[\s._-]*RIP\b/i,
  /\bBLU[\s._-]*RAY\b/i,
  /\bBD[\s._-]*RIP\b/i,
  /\bHD[\s._-]*RIP\b/i,
  /\bHDTV\b/i,
  /\bDVDRIP\b/i,
  /\bCAMRIP\b/i,
  /\bREMUX\b/i,
];

const CODEC_PATTERNS = [
  /\bAV1\b/i,
  /\bH\.?265\b/i,
  /\bX265\b/i,
  /\bHEVC\b/i,
  /\bH\.?264\b/i,
  /\bX264\b/i,
  /\bAVC\b/i,
];

const AUDIO_PATTERNS = [
  /\bDDP[\s._-]*\d(?:\.\d)?\b/i,
  /\bDD\+[\s._-]*\d(?:\.\d)?\b/i,
  /\bDTS[\s._-]*HD\b/i,
  /\bDTS\b/i,
  /\bTRUEHD\b/i,
  /\bATMOS\b/i,
  /\bAAC[\s._-]*\d(?:\.\d)?\b/i,
  /\bAC3\b/i,
  /\bEAC3\b/i,
  /\bFLAC\b/i,
];

const LANGUAGE_PATTERNS = [
  /\bMULTI[\s._-]*AUDIO\b/i,
  /\bDUAL[\s._-]*AUDIO\b/i,
  /\bHINDI\b/i,
  /\bBENGALI\b/i,
  /\bBANGLA\b/i,
  /\bENGLISH\b/i,
  /\bTAMIL\b/i,
  /\bTELUGU\b/i,
  /\bMALAYALAM\b/i,
  /\bKANNADA\b/i,
  /\bJAPANESE\b/i,
  /\bKOREAN\b/i,
  /\bCHINESE\b/i,
];

/**
 * Remove common Telegram bot tags and unwanted symbols.
 */
function normalizeFileName(value: string): string {
  return value
    .replace(/\.[a-z0-9]{2,5}$/i, "")
    .replace(/^@\S+\s+/, "")
    .replace(/^\[[^\]]+\]\s*/, "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Find the first matching metadata pattern.
 */
function findPattern(
  value: string,
  patterns: RegExp[]
): string | null {
  for (const pattern of patterns) {
    const match = value.match(pattern);

    if (match?.[0]) {
      return match[0]
        .replace(/[._-]+/g, " ")
        .trim()
        .toUpperCase();
    }
  }

  return null;
}

/**
 * Extract the video file extension.
 */
function extractExtension(value: string): string | null {
  const match = value.match(/\.([a-z0-9]{2,5})$/i);

  if (!match) return null;

  const extension = match[1].toLowerCase();

  return VIDEO_EXTENSIONS.includes(extension)
    ? extension
    : null;
}

/**
 * Extract a release year between 1900 and 2099.
 */
function extractYear(value: string): number | null {
  const match = value.match(
    /(?:^|[\s._(\[])(19\d{2}|20\d{2})(?=$|[\s._)\]])/
  );

  if (!match) return null;

  const year = Number(match[1]);

  const currentYear = new Date().getFullYear();

  if (year < 1900 || year > currentYear + 2) {
    return null;
  }

  return year;
}

/**
 * Extract season and episode information.
 *
 * Supported:
 * S01E02
 * S01 E02
 * S01E 02
 * S1 E2
 * 1x02
 * Season 1 Episode 2
 */
function extractEpisodeInfo(value: string): {
  season: number | null;
  episode: number | null;
  index: number;
  length: number;
} {
  const patterns = [
    /\bS\s*(\d{1,2})\s*E\s*(\d{1,3})\b/i,
    /\b(\d{1,2})\s*x\s*(\d{1,3})\b/i,
    /\bSeason\s*(\d{1,2})\s*Episode\s*(\d{1,3})\b/i,
  ];

  for (const pattern of patterns) {
    const match = pattern.exec(value);

    if (match) {
      return {
        season: Number(match[1]),
        episode: Number(match[2]),
        index: match.index,
        length: match[0].length,
      };
    }
  }

  return {
    season: null,
    episode: null,
    index: -1,
    length: 0,
  };
}

/**
 * Find where technical metadata begins.
 */
function findMetadataStart(value: string): number {
  const patterns = [
    /\b(?:2160p|1440p|1080p|720p|576p|480p|360p|4k|8k)\b/i,
    /\b(?:WEB[\s._-]*DL|WEB[\s._-]*RIP|BLU[\s._-]*RAY|BD[\s._-]*RIP|HDTV|REMUX)\b/i,
    /\b(?:AV1|X265|X264|HEVC|H\.?265|H\.?264|AVC)\b/i,
    /\b(?:DDP|DD\+|DTS|AAC|AC3|EAC3|TRUEHD|ATMOS|FLAC)\b/i,
    /\b(?:NF|AMZN|DSNP|ATVP|HMAX|JIOHOTSTAR|ZEE5)\b/i,
    /\b(?:MULTI[\s._-]*AUDIO|DUAL[\s._-]*AUDIO|HINDI|BENGALI|BANGLA|ENGLISH|TAMIL|TELUGU)\b/i,
    /\b(?:19\d{2}|20\d{2})\b/,
  ];

  let firstIndex = -1;

  for (const pattern of patterns) {
    const match = pattern.exec(value);

    if (match && (firstIndex === -1 || match.index < firstIndex)) {
      firstIndex = match.index;
    }
  }

  return firstIndex === -1 ? value.length : firstIndex;
}

/**
 * Clean title text without removing meaningful words.
 */
function cleanTitle(value: string): string {
  return value
    .replace(/^[\s._\-()[\]]+/, "")
    .replace(/[\s._\-()[\]]+$/, "")
    .replace(/[._]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Parse a Telegram file name into media metadata.
 */
export function parseBotFileName(
  originalName: string
): ParsedFileMetadata {
  const normalized = normalizeFileName(originalName);

  const extension = extractExtension(originalName);

  const episodeInfo = extractEpisodeInfo(normalized);

  const year = extractYear(normalized);

  const resolution = findPattern(
    normalized,
    RESOLUTION_PATTERNS
  );

  const source = findPattern(
    normalized,
    SOURCE_PATTERNS
  );

  const codec = findPattern(
    normalized,
    CODEC_PATTERNS
  );

  const audio = findPattern(
    normalized,
    AUDIO_PATTERNS
  );

  const language = findPattern(
    normalized,
    LANGUAGE_PATTERNS
  );

  const metadataStart = findMetadataStart(normalized);

  let titlePart = "";
  let episodeTitle: string | null = null;

  let type: ParsedMediaType = "unknown";

  if (episodeInfo.index >= 0) {
    type = "series";

    titlePart = normalized.slice(
      0,
      episodeInfo.index
    );

    const episodeStart =
      episodeInfo.index + episodeInfo.length;

    const remaining = normalized.slice(episodeStart);

    const nextMetadata = findMetadataStart(remaining);

    const possibleEpisodeTitle = cleanTitle(
      remaining.slice(0, nextMetadata)
    );

    episodeTitle = possibleEpisodeTitle || null;
  } else {
    titlePart = normalized.slice(
      0,
      metadataStart
    );

    if (titlePart.trim()) {
      type = "movie";
    }
  }

  let title = cleanTitle(titlePart);

  if (!title && type === "unknown") {
    title = cleanTitle(normalized);
  }

  const quality = resolution
    ? resolution.toUpperCase() === "4K"
      ? "2160p"
      : resolution.toUpperCase() === "8K"
        ? "4320p"
        : resolution.toLowerCase()
    : null;

  return {
    originalName,
    cleanName: normalized,
    title,
    type,

    year,

    season: episodeInfo.season,
    episode: episodeInfo.episode,
    episodeTitle,

    resolution,
    quality,
    source,
    codec,
    audio,
    language,

    extension,

    isSeries: type === "series",
    isMovie: type === "movie",
  };
}

/**
 * Parse multiple Telegram file names.
 */
export function parseBotFileNames(
  fileNames: string[]
): ParsedFileMetadata[] {
  return fileNames.map((fileName) =>
    parseBotFileName(fileName)
  );
}

/**
 * Check whether a file name appears to be a series episode.
 */
export function isSeriesFile(fileName: string): boolean {
  return extractEpisodeInfo(
    normalizeFileName(fileName)
  ).index >= 0;
}

/**
 * Check whether a file name has a recognizable video extension.
 */
export function isSupportedVideoFile(fileName: string): boolean {
  return extractExtension(fileName) !== null;
}

/**
 * Get a normalized title for grouping related files.
 */
export function getNormalizedMediaTitle(
  fileName: string
): string {
  return parseBotFileName(fileName).title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
