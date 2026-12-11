/**
 * CHITROBARI
 * Central Media Types
 *
 * Supports:
 * - Movies
 * - Web Series
 * - Multiple video qualities
 * - Print / Source information
 * - Episode information
 * - Poster and fallback thumbnails
 */

export type MediaType = "movie" | "series";

export interface Media {
  // Basic identification
  _id?: string;
  title: string;
  slug?: string;
  type: MediaType;

  // Artwork
  poster?: string;
  backdrop?: string;
  thumbnail?: string;
  description?: string;

  // Movie / Series information
  releaseYear?: number;
  rating?: number;
  genres?: string[];
  languages?: string[];

  // Video information
  duration?: number;
  quality?: string;
  qualities?: string[];

  // Print / Source information
  print?: string;
  source?: string;
  codec?: string;
  audio?: string;

  // File information
  originalFileName?: string;
  fileCount?: number;
  fileSize?: number;

  // Series information
  totalSeasons?: number;
  totalEpisodes?: number;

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
