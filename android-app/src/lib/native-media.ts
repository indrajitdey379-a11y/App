
import { registerPlugin } from "@capacitor/core";

export interface StreamOptions {
  url: string;
  title: string;
  quality: string;
}

export interface DownloadOptions {
  url: string;
  title: string;
  quality: string;
  fileName: string;
}

export interface DownloadTask {
  id: string;
  title: string;
  fileName: string;
  savedPath?: string;
  status:
    | "queued"
    | "downloading"
    | "paused"
    | "completed"
    | "cancelled"
    | "failed";
  progress: number;
  downloadedBytes: number;
  totalBytes: number;
}

export interface NativeMediaPlugin {
  openStream(options: StreamOptions): Promise<void>;

  startDownload(options: DownloadOptions): Promise<{
    downloadId: string;
  }>;

  openDownloadedFile(options: {
    savedPath: string;
  }): Promise<void>;

  pauseDownload(options: {
    downloadId: string;
  }): Promise<void>;

  resumeDownload(options: {
    downloadId: string;
  }): Promise<{
    downloadId: string;
  }>;

  cancelDownload(options: {
    downloadId: string;
  }): Promise<void>;

  getDownloads(): Promise<{
    downloads: DownloadTask[];
  }>;

  saveToGallery(options: {
    downloadId: string;
  }): Promise<void>;
}

const NativeMedia =
  registerPlugin<NativeMediaPlugin>("NativeMedia");

export default NativeMedia;
