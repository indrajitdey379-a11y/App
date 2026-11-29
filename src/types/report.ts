
export type ReportType =
  | "broken-file"
  | "wrong-movie"
  | "wrong-quality"
  | "subtitle-issue"
  | "other";

export type ReportStatus =
  | "pending"
  | "reviewing"
  | "resolved"
  | "rejected";

export interface MediaReport {
  _id?: string;
  userId?: string;
  mediaId: string;
  mediaTitle: string;
  type: ReportType;
  description?: string;
  status: ReportStatus;
  adminNote?: string;
  createdAt: Date | string;
  updatedAt?: Date | string;
}

export interface CreateReportInput {
  mediaId: string;
  mediaTitle: string;
  type: ReportType;
  description?: string;
}
