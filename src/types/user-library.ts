
export interface WatchlistItem {
  _id?: string;
  userId: string;
  mediaId: string;
  mediaType: "movie" | "series";
  addedAt: Date | string;
}

export interface WatchHistoryItem {
  _id?: string;
  userId: string;
  mediaId: string;
  mediaType: "movie" | "series";
  watchedAt: Date | string;
  progressSeconds?: number;
  durationSeconds?: number;
  completed?: boolean;
}

export interface ContinueWatchingItem {
  mediaId: string;
  mediaType: "movie" | "series";
  progressSeconds: number;
  durationSeconds: number;
  lastWatchedAt: Date | string;
}
