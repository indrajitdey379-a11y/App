
export interface SeriesInfo {
  _id?: string;
  mediaId: string;
  title: string;
  totalSeasons: number;
  totalEpisodes?: number;
}

export interface SeriesSeason {
  _id?: string;
  seriesId: string;
  seasonNumber: number;
  title?: string;
  releaseYear?: number;
  episodes: SeriesEpisode[];
}

export interface SeriesEpisode {
  _id?: string;
  seriesId: string;
  seasonNumber: number;
  episodeNumber: number;
  title: string;
  description?: string;
  duration?: number;
  thumbnail?: string;
  releaseDate?: Date | string;
  quality?: string;
}

export interface EpisodePlayback {
  seriesId: string;
  seasonNumber: number;
  episodeNumber: number;
  fileId: string;
}
