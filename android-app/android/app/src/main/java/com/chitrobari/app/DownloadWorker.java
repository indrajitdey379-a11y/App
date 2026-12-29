
package com.chitrobari.app;

import android.app.NotificationManager;
import android.content.Context;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Environment;

import androidx.annotation.NonNull;
import androidx.work.Data;
import androidx.work.ForegroundInfo;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.IOException;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import okhttp3.ResponseBody;

public class DownloadWorker extends Worker {

    public static final String KEY_URL = "url";
    public static final String KEY_FILE_NAME = "fileName";
    public static final String KEY_TITLE = "title";
    public static final String KEY_PROGRESS = "progress";
    public static final String KEY_ERROR = "error";

    private static final int MAX_RETRIES = 4;
    private static final int BUFFER_SIZE = 64 * 1024;

    private final int notificationId;

    public DownloadWorker(
        @NonNull Context context,
        @NonNull WorkerParameters params
    ) {
        super(context, params);
        notificationId = getId().hashCode() & 0x7fffffff;
    }

    private ForegroundInfo createForegroundInfo(
        String title,
        int progress
    ) {
        android.app.Notification notification =
            DownloadNotification.build(
                getApplicationContext(),
                title,
                progress,
                false,
                getId()
            );

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            return new ForegroundInfo(
                notificationId,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC
            );
        }

        return new ForegroundInfo(notificationId, notification);
    }

    private void updateNotification(
        String title,
        int progress
    ) throws ExecutionException, InterruptedException {

        setForegroundAsync(
            createForegroundInfo(title, progress)
        ).get();
    }

    private Result failed(String message) {
        Data output = new Data.Builder()
            .putString(KEY_ERROR, message)
            .build();

        return Result.failure(output);
    }

    private Result retryOrFail(String message) {
        if (getRunAttemptCount() >= MAX_RETRIES) {
            return failed(message);
        }

        return Result.retry();
    }

    private long getContentRangeStart(String value) {
        if (value == null) return -1;

        Matcher matcher = Pattern
            .compile(
                "bytes\\s+(\\d+)-(\\d+)/(\\d+|\\*)",
                Pattern.CASE_INSENSITIVE
            )
            .matcher(value.trim());

        if (!matcher.matches()) return -1;

        try {
            return Long.parseLong(matcher.group(1));
        } catch (NumberFormatException e) {
            return -1;
        }
    }

    private long getContentRangeTotal(String value) {
        if (value == null) return -1;

        Matcher matcher = Pattern
            .compile(
                "bytes\\s+\\d+-\\d+/(\\d+|\\*)",
                Pattern.CASE_INSENSITIVE
            )
            .matcher(value.trim());

        if (!matcher.matches()) return -1;

        String total = matcher.group(1);

        if (total == null || "*".equals(total)) {
            return -1;
        }

        try {
            return Long.parseLong(total);
        } catch (NumberFormatException e) {
            return -1;
        }
    }

    private boolean isHtmlOrJson(String contentType) {
        if (contentType == null) return false;

        String type = contentType.toLowerCase();

        return type.contains("text/html")
            || type.contains("application/json")
            || type.contains("text/plain");
    }

    private File getOutputFile(
        File directory,
        String fileName
    ) throws Exception {

        File safeDirectory = directory.getCanonicalFile();

        File output = new File(
            safeDirectory,
            fileName
        ).getCanonicalFile();

        String allowedPrefix =
            safeDirectory.getPath() + File.separator;

        if (!output.getPath().startsWith(allowedPrefix)) {
            throw new IOException("Invalid file name.");
        }

        return output;
    }

    private Data createProgressData(
        int progress,
        long downloadedBytes,
        long totalBytes
    ) {
        return new Data.Builder()
            .putInt(KEY_PROGRESS, progress)
            .putLong("downloadedBytes", downloadedBytes)
            .putLong("totalBytes", totalBytes)
            .build();
    }

    private Result checkStorageBeforeDownload(
        long expectedBytes
    ) {
        try {
            boolean allowed =
                DownloadStorage.canAcceptDownload(
                    getApplicationContext(),
                    expectedBytes
                );

            if (!allowed) {
                return failed(
                    "Download storage limit reached or device free space is too low. Free some storage and try again."
                );
            }

            return null;

        } catch (Exception e) {
            return failed(
                "Unable to check download storage: "
                    + (e.getMessage() == null
                        ? "Unknown error"
                        : e.getMessage())
            );
        }
    }

    private boolean canWriteBlock(
        long additionalBytes
    ) {
        try {
            File directory =
                DownloadStorage.getDownloadDirectory(
                    getApplicationContext()
                );

            long currentUsage =
                DownloadStorage.calculateDirectoryUsage(
                    directory
                );

            return DownloadStorage.canWriteAdditionalBytes(
                getApplicationContext(),
                currentUsage,
                additionalBytes
            );

        } catch (Exception e) {
            return false;
        }
    }

    @NonNull
    @Override
    public Result doWork() {

        String url = getInputData().getString(KEY_URL);
        String fileName = getInputData().getString(KEY_FILE_NAME);
        String title = getInputData().getString(KEY_TITLE);

        if (title == null || title.trim().isEmpty()) {
            title = "ChitroBari";
        }

        if (url == null || url.trim().isEmpty()) {
            return failed("Download URL is missing.");
        }

        if (fileName == null || fileName.trim().isEmpty()) {
            return failed("File name is missing.");
        }

        if (!url.startsWith("https://")
                && !url.startsWith("http://")) {
            return failed("Invalid download URL.");
        }

        File directory;

        try {
            directory = DownloadStorage.getDownloadDirectory(
                getApplicationContext()
            );
        } catch (Exception e) {
            return failed(
                "Download storage is unavailable: "
                    + (e.getMessage() == null
                        ? "Unknown error"
                        : e.getMessage())
            );
        }

        File output;

        try {
            output = getOutputFile(directory, fileName);
        } catch (Exception e) {
            return failed("Invalid download file path.");
        }

        OkHttpClient client = new OkHttpClient.Builder()
            .followRedirects(true)
            .followSslRedirects(true)
            .connectTimeout(30, TimeUnit.SECONDS)
            .readTimeout(60, TimeUnit.SECONDS)
            .writeTimeout(60, TimeUnit.SECONDS)
            .callTimeout(0, TimeUnit.MILLISECONDS)
            .build();

        try {
            updateNotification(title, 0);

            if (isStopped()) {
                return Result.failure();
            }

            boolean forceFreshDownload = false;
            int freshRestartCount = 0;

            while (true) {

                if (isStopped()) {
                    return Result.failure();
                }

                long existingBytes =
                    !forceFreshDownload && output.exists()
                        ? output.length()
                        : 0;

                // Resume-এর আগে বর্তমান storage পরীক্ষা।
                Result storageResult =
                    checkStorageBeforeDownload(1L);

                if (storageResult != null) {
                    return storageResult;
                }

                Request.Builder requestBuilder =
                    new Request.Builder()
                        .url(url)
                        .header(
                            "User-Agent",
                            "ChitroBari-Android/1.0"
                        )
                        .header("Accept", "*/*");

                if (existingBytes > 0) {
                    requestBuilder.header(
                        "Range",
                        "bytes=" + existingBytes + "-"
                    );
                }

                try (Response response = client.newCall(
                    requestBuilder.build()
                ).execute()) {

                    if (isStopped()) {
                        return Result.failure();
                    }

                    int responseCode = response.code();

                    if (responseCode == 416) {

                        if (freshRestartCount >= 1) {
                            return failed(
                                "Server rejected the resume request again. Please start a new download."
                            );
                        }

                        if (output.exists() && !output.delete()) {
                            return failed(
                                "Unable to reset the incomplete download."
                            );
                        }

                        forceFreshDownload = true;
                        freshRestartCount++;
                        continue;
                    }

                    if (responseCode == 401
                            || responseCode == 403) {
                        return failed(
                            "The temporary download link has expired or access was denied. Generate a new link."
                        );
                    }

                    if (responseCode == 404) {
                        return failed(
                            "The requested media file was not found."
                        );
                    }

                    if (responseCode >= 400
                            && responseCode < 500) {
                        return failed(
                            "Server rejected the download. HTTP "
                                + responseCode
                        );
                    }

                    if (responseCode >= 500) {
                        return retryOrFail(
                            "The download server is temporarily unavailable."
                        );
                    }

                    if (!response.isSuccessful()) {
                        return failed(
                            "Unexpected server response: HTTP "
                                + responseCode
                        );
                    }

                    ResponseBody body = response.body();

                    if (body == null) {
                        return retryOrFail(
                            "The server returned an empty response."
                        );
                    }

                    String contentType =
                        response.header("Content-Type");

                    if (isHtmlOrJson(contentType)) {
                        return failed(
                            "The server returned a web page instead of a video file. The download link may not be a direct media link."
                        );
                    }

                    boolean append = false;

                    if (existingBytes > 0
                            && responseCode == 206) {

                        long rangeStart =
                            getContentRangeStart(
                                response.header("Content-Range")
                            );

                        if (rangeStart != existingBytes) {

                            if (freshRestartCount >= 1) {
                                return failed(
                                    "The server returned an invalid resume range."
                                );
                            }

                            if (output.exists()
                                    && !output.delete()) {
                                return failed(
                                    "Unable to reset the incomplete download."
                                );
                            }

                            forceFreshDownload = true;
                            freshRestartCount++;
                            continue;
                        }

                        append = true;

                    } else if (responseCode == 206) {

                        return failed(
                            "The server returned partial content without a valid resume position."
                        );
                    }

                    if (!append) {
                        existingBytes = 0;
                    }

                    long responseBytes = body.contentLength();

                    long totalBytes = -1;

                    if (responseCode == 206) {
                        totalBytes = getContentRangeTotal(
                            response.header("Content-Range")
                        );
                    }

                    if (totalBytes <= 0 && responseBytes > 0) {
                        totalBytes = existingBytes + responseBytes;
                    }

                    // File size জানা থাকলে পুরো ফাইলের জন্য আগেই পরীক্ষা।
                    if (totalBytes > 0) {
                        long additionalExpected = Math.max(
                            0L,
                            totalBytes - existingBytes
                        );

                        try {
                            File storageDirectory =
                                DownloadStorage.getDownloadDirectory(
                                    getApplicationContext()
                                );

                            long currentUsage =
                                DownloadStorage.calculateDirectoryUsage(
                                    storageDirectory
                                );

                            if (!DownloadStorage.canWriteAdditionalBytes(
                                    getApplicationContext(),
                                    currentUsage,
                                    additionalExpected
                                )) {
                                return failed(
                                    "This file exceeds the available ChitroBari download storage. Free some space and try again."
                                );
                            }

                        } catch (Exception e) {
                            return failed(
                                "Unable to verify available download storage."
                            );
                        }
                    }

                    long downloadedBytes = existingBytes;
                    int lastProgress = -1;

                    try (
                        InputStream input = body.byteStream();
                        FileOutputStream outputStream =
                            new FileOutputStream(output, append)
                    ) {
                        byte[] buffer = new byte[BUFFER_SIZE];
                        int count;

                        while ((count = input.read(buffer)) != -1) {

                            if (isStopped()) {
                                outputStream.flush();
                                return Result.failure();
                            }

                            // প্রতিটি ব্লক লেখার আগে 40GB ও device space পরীক্ষা।
                            if (!canWriteBlock(count)) {
                                outputStream.flush();

                                return failed(
                                    "Download stopped because the 40 GB download limit or device free-space reserve was reached. Your partial file has been kept."
                                );
                            }

                            outputStream.write(buffer, 0, count);
                            downloadedBytes += count;

                            int progress = totalBytes > 0
                                ? (int) Math.min(
                                    99,
                                    (downloadedBytes * 100)
                                        / totalBytes
                                )
                                : 0;

                            setProgressAsync(
                                createProgressData(
                                    progress,
                                    downloadedBytes,
                                    totalBytes
                                )
                            );

                            if (progress != lastProgress) {
                                updateNotification(
                                    title,
                                    progress
                                );

                                lastProgress = progress;
                            }
                        }

                        outputStream.flush();
                    }

                    if (!output.exists()
                            || output.length() <= 0) {
                        return failed(
                            "Downloaded file is empty."
                        );
                    }

                    if (totalBytes > 0
                            && output.length() < totalBytes) {
                        return retryOrFail(
                            "The download stopped before the complete file was received."
                        );
                    }

                    if (totalBytes > 0
                            && output.length() > totalBytes) {
                        return failed(
                            "Downloaded file size is larger than expected. Please start again."
                        );
                    }

                    NotificationManager manager =
                        (NotificationManager)
                            getApplicationContext()
                                .getSystemService(
                                    Context.NOTIFICATION_SERVICE
                                );

                    if (manager != null) {
                        manager.notify(
                            notificationId,
                            DownloadNotification.build(
                                getApplicationContext(),
                                title,
                                100,
                                true
                            )
                        );
                    }

                    Data result = new Data.Builder()
                        .putString(
                            "savedPath",
                            output.getAbsolutePath()
                        )
                        .putString(KEY_TITLE, title)
                        .putInt(KEY_PROGRESS, 100)
                        .putLong(
                            "downloadedBytes",
                            output.length()
                        )
                        .putLong(
                            "totalBytes",
                            output.length()
                        )
                        .build();

                    return Result.success(result);
                }
            }

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return Result.failure();

        } catch (ExecutionException e) {
            return failed(
                "Unable to start download notification."
            );

        } catch (IOException e) {
            if (isStopped()) {
                return Result.failure();
            }

            return retryOrFail(
                "Network interrupted. Please check your connection and try again."
            );

        } catch (Exception e) {
            if (isStopped()) {
                return Result.failure();
            }

            return failed(
                "Download error: "
                    + (e.getMessage() == null
                        ? "Unknown error"
                        : e.getMessage())
            );
        }
    }
}
