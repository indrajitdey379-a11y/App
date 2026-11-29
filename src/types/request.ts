
export type RequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "completed";

export interface MovieRequest {
  _id?: string;
  userId: string;
  title: string;
  releaseYear?: number;
  language?: string;
  type: "movie" | "series";
  description?: string;
  status: RequestStatus;
  adminNote?: string;
  createdAt: Date | string;
  updatedAt?: Date | string;
}

export interface CreateMovieRequestInput {
  title: string;
  releaseYear?: number;
  language?: string;
  type: "movie" | "series";
  description?: string;
}
