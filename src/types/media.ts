
export type MediaType = "movie" | "series";

export interface Media {
  _id?: string;
  title: string;
  slug?: string;
  type: MediaType;

  poster?: string;
  backdrop?: string;
  description?: string;

  releaseYear?: number;
  rating?: number;
  genres?: string[];
  languages?: string[];

  duration?: number;
  quality?: string;

  totalSeasons?: number;
  totalEpisodes?: number;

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
