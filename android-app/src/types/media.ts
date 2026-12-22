
/**
 * CHITROBARI
 * Central Media Types
 */

export type MediaType = "movie" | "series";

export interface Media {
  // Identity
  _id?: string;
  catalogId?: string;
  tmdbId?: number | null;
  title: string;
  slug?: string;
  type: MediaType;

  // TMDB information
  poster?: string;
  backdrop?: string;
  thumbnail?: string;
  overview?: string;
  description?: string;
  releaseYear?: number;
  rating?: number;
  genres?: string[];

  // Catalogue information
  originalFileName?: string;
  tmdbQuery?: string;
  hasCover?: boolean;

  // Video variants
  duration?: number;
  quality?: string;
  qualities?: string[];
  print?: string;
  source?: string;
  sources?: string[];
  resolution?: string;
  codec?: string;
  audio?: string;
  languages?: string[];

  // File information
  fileCount?: number;
  fileSize?: number;

  // Series information
  seasons?: number[];
  totalSeasons?: number;
  totalEpisodes?: number;
  seasonPackCount?: number;
  episodes?: string[];

  // Episode-specific information
  seasonNumber?: number;
  episodeNumber?: number;
  episodeTitle?: string;

  // Database timestamps
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface Episode {
  _id?: string;
  seriesId: string;
  seasonNumber: number;
  episodeNumber: number;
  title: string;
  description?: string;
  duration?: number;
  quality?: string;
  qualities?: string[];
  print?: string;
  source?: string;
  originalFileName?: string;
}

export interface Season {
  seasonNumber: number;
  title?: string;
  episodes: Episode[];
}

export interface MediaSearchParams {
  query?: string;
  type?: MediaType;
  year?: number;
  language?: string;
  quality?: string;
  page?: number;
  limit?: number;
}
