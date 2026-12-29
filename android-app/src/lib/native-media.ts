
import { registerPlugin } from "@capacitor/core";

export interface StreamOptions {
  url: string;
  title: string;
  quality: string;
}

export interface DownloadOptions {
  url: string;
  fileId: string;
  title: string;
  quality: string;
  fileName: string;
  posterUrl?: string;
}

export interface DownloadTask {
  id: string;
  title: string;
  fileName: string;
  posterUrl?: string;
  savedPath?: string;

  status:
    | "queued"
    | "downloading"
    | "completed"
    | "cancelled"
    | "failed";

  progress: number;
  downloadedBytes: number;
  totalBytes: number;
  error?: string;
}

export interface DownloadStorageInfo {
  usedBytes: number;
  limitBytes: number;
  remainingBytes: number;
  deviceFreeBytes: number;
  deviceTotalBytes: number;

  usedFormatted: string;
  limitFormatted: string;
  remainingFormatted: string;
  deviceFreeFormatted: string;
  deviceTotalFormatted: string;

  hasMinimumFreeSpace: boolean;
}

export interface NativeMediaPlugin {
  openStream(options: StreamOptions): Promise<void>;

  startDownload(options: DownloadOptions): Promise<{
    downloadId: string;
  }>;

  getDownloads(): Promise<{
    downloads: DownloadTask[];
  }>;

  getStorageInfo(): Promise<DownloadStorageInfo>;

  cancelDownload(options: {
    downloadId: string;
  }): Promise<void>;

  openDownloadedFile(options: {
    savedPath: string;
  }): Promise<void>;

  saveToGallery(options: {
    savedPath: string;
  }): Promise<{
    uri: string;
    message: string;
  }>;
}

const NativeMedia =
  registerPlugin<NativeMediaPlugin>("NativeMedia");

export default NativeMedia;
