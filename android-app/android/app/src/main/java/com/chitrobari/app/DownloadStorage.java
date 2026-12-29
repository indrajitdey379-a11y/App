
package com.chitrobari.app;

import android.content.Context;
import android.os.Environment;
import android.os.StatFs;

import java.io.File;
import java.io.IOException;
import java.util.HashSet;
import java.util.Set;

/**
 * ChitroBari native download storage manager.
 *
 * Download location:
 * Android/data/<package>/files/Movies
 *
 * Maximum download storage target: 40 GB
 * Minimum device free-space reserve: 256 MB
 */
public final class DownloadStorage {

    public static final long MAX_DOWNLOAD_BYTES =
        40L * 1024L * 1024L * 1024L;

    public static final long MIN_FREE_BYTES =
        256L * 1024L * 1024L;

    private DownloadStorage() {
        // Utility class.
    }

    public static final class StorageInfo {

        public final long usedBytes;
        public final long limitBytes;
        public final long remainingBytes;
        public final long deviceFreeBytes;
        public final long deviceTotalBytes;

        public StorageInfo(
            long usedBytes,
            long limitBytes,
            long remainingBytes,
            long deviceFreeBytes,
            long deviceTotalBytes
        ) {
            this.usedBytes = usedBytes;
            this.limitBytes = limitBytes;
            this.remainingBytes = remainingBytes;
            this.deviceFreeBytes = deviceFreeBytes;
            this.deviceTotalBytes = deviceTotalBytes;
        }

        public boolean hasMinimumFreeSpace() {
            return deviceFreeBytes > MIN_FREE_BYTES;
        }
    }

    /**
     * Returns the app's actual download directory.
     */
    public static File getDownloadDirectory(Context context)
        throws IOException {

        File directory = context.getExternalFilesDir(
            Environment.DIRECTORY_MOVIES
        );

        if (directory == null) {
            throw new IOException(
                "Download storage is unavailable on this device."
            );
        }

        if (!directory.exists() && !directory.mkdirs()) {
            throw new IOException(
                "Unable to create ChitroBari download folder."
            );
        }

        if (!directory.isDirectory()) {
            throw new IOException(
                "Download location is not a directory."
            );
        }

        return directory.getCanonicalFile();
    }

    /**
     * Calculates the total size of files in the download directory.
     */
    public static long calculateDirectoryUsage(File directory)
        throws IOException {

        if (directory == null) {
            throw new IOException(
                "Download directory is unavailable."
            );
        }

        File root = directory.getCanonicalFile();

        if (!root.exists() || !root.isDirectory()) {
            return 0L;
        }

        Set<String> visitedDirectories = new HashSet<>();

        return calculateDirectoryUsageRecursive(
            root,
            root,
            visitedDirectories
        );
    }

    private static long calculateDirectoryUsageRecursive(
        File root,
        File current,
        Set<String> visitedDirectories
    ) throws IOException {

        File canonicalCurrent = current.getCanonicalFile();

        String rootPath = root.getCanonicalPath();
        String currentPath = canonicalCurrent.getCanonicalPath();

        // Do not follow paths outside the download directory.
        if (!currentPath.equals(rootPath)
                && !currentPath.startsWith(
                    rootPath + File.separator
                )) {

            return 0L;
        }

        if (canonicalCurrent.isFile()) {
            return canonicalCurrent.length();
        }

        if (!canonicalCurrent.isDirectory()) {
            return 0L;
        }

        // Prevent repeated traversal and directory-link loops.
        if (!visitedDirectories.add(currentPath)) {
            return 0L;
        }

        File[] children = canonicalCurrent.listFiles();

        if (children == null) {
            return 0L;
        }

        long total = 0L;

        for (File child : children) {

            long size = calculateDirectoryUsageRecursive(
                root,
                child,
                visitedDirectories
            );

            if (Long.MAX_VALUE - total < size) {
                return Long.MAX_VALUE;
            }

            total += size;
        }

        return total;
    }

    /**
     * Reads actual device storage information.
     */
    public static StorageInfo getStorageInfo(Context context)
        throws IOException {

        File directory = getDownloadDirectory(context);

        long usedBytes = calculateDirectoryUsage(directory);

        StatFs statFs = new StatFs(
            directory.getAbsolutePath()
        );

        long availableBytes = statFs.getAvailableBytes();
        long totalBytes = statFs.getTotalBytes();

        long remainingBytes = Math.max(
            0L,
            MAX_DOWNLOAD_BYTES - usedBytes
        );

        return new StorageInfo(
            usedBytes,
            MAX_DOWNLOAD_BYTES,
            remainingBytes,
            availableBytes,
            totalBytes
        );
    }

    /**
     * Checks whether another download can start.
     *
     * expectedBytes:
     * Positive value = known expected download size.
     * Zero or negative = unknown size.
     */
    public static boolean canAcceptDownload(
        Context context,
        long expectedBytes
    ) throws IOException {

        StorageInfo info = getStorageInfo(context);

        if (!info.hasMinimumFreeSpace()) {
            return false;
        }

        long requiredBytes = Math.max(1L, expectedBytes);

        if (requiredBytes > info.remainingBytes) {
            return false;
        }

        long usableDeviceSpace =
            info.deviceFreeBytes - MIN_FREE_BYTES;

        if (requiredBytes > usableDeviceSpace) {
            return false;
        }

        return true;
    }

    /**
     * Checks storage before writing a new data block.
     *
     * currentDirectoryUsage already includes the partial file.
     */
    public static boolean canWriteAdditionalBytes(
        Context context,
        long currentDirectoryUsage,
        long additionalBytes
    ) throws IOException {

        if (additionalBytes <= 0L) {
            return true;
        }

        if (currentDirectoryUsage < 0L) {
            return false;
        }

        if (currentDirectoryUsage > MAX_DOWNLOAD_BYTES) {
            return false;
        }

        long remainingDownloadSpace =
            MAX_DOWNLOAD_BYTES - currentDirectoryUsage;

        if (additionalBytes > remainingDownloadSpace) {
            return false;
        }

        File directory = getDownloadDirectory(context);

        StatFs statFs = new StatFs(
            directory.getAbsolutePath()
        );

        long availableBytes = statFs.getAvailableBytes();

        long usableDeviceSpace =
            availableBytes - MIN_FREE_BYTES;

        if (usableDeviceSpace <= 0L) {
            return false;
        }

        return additionalBytes <= usableDeviceSpace;
    }

    /**
     * Human-readable byte formatting.
     */
    public static String formatBytes(long bytes) {

        if (bytes < 0L) {
            bytes = 0L;
        }

        if (bytes < 1024L) {
            return bytes + " B";
        }

        double value = bytes;

        String[] units = {
            "B", "KB", "MB", "GB", "TB"
        };

        int unitIndex = 0;

        while (value >= 1024.0
                && unitIndex < units.length - 1) {

            value /= 1024.0;
            unitIndex++;
        }

        return String.format(
            java.util.Locale.US,
            "%.2f %s",
            value,
            units[unitIndex]
        );
    }
}
