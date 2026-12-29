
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
    | "paused"
    | "completed"
    | "cancelled"
    | "failed";

  progress: number;
  downloadedBytes: number;
  totalBytes: number;
  error?: string;
}

/**
 * Native Android download storage information.
 *
 * usedBytes:
 * Total size of files in ChitroBari's download directory.
 *
 * limitBytes:
 * ChitroBari's configured download storage limit.
 *
 * remainingBytes:
 * Remaining space under ChitroBari's configured limit.
 *
 * deviceFreeBytes:
 * Actual free space available on the device volume.
 *
 * deviceTotalBytes:
 * Total capacity of the device volume containing downloads.
 */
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

  /**
   * Reads actual native download storage information.
   */
  getStorageInfo(): Promise<DownloadStorageInfo>;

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
