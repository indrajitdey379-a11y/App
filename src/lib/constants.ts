
export const SITE_NAME = "ChitroBari";

export const SITE_DESCRIPTION =
  "Explore movies and series on ChitroBari.";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const TMDB_IMAGE_BASE_URL =
  "https://image.tmdb.org/t/p/";

export const IMAGE_SIZES = {
  poster: "w500",
  backdrop: "w1280",
  thumbnail: "w342",
  original: "original",
} as const;

export const ROUTES = {
  home: "/",
  movies: "/movies",
  series: "/series",
  search: "/search",
  login: "/login",
  register: "/register",
  watchlist: "/watchlist",
  history: "/history",
  requests: "/requests",
  profile: "/profile",
  admin: "/admin",
} as const;

export const CONTENT_TYPES = {
  movie: "movie",
  series: "series",
} as const;

export const DEFAULT_PAGE_SIZE = 20;

export const MAX_SEARCH_LENGTH = 100;

export const SUPPORTED_LANGUAGES = [
  "Bengali",
  "Hindi",
  "English",
  "Tamil",
  "Telugu",
  "Malayalam",
  "Kannada",
] as const;

export const QUALITY_OPTIONS = [
  "480p",
  "720p",
  "1080p",
  "2160p",
] as const;
