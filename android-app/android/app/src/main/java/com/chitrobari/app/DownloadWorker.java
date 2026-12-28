
package com.chitrobari.app;

import android.content.Context;
import android.os.Environment;
import android.os.Build;
import android.content.pm.ServiceInfo;
import android.app.NotificationManager;

import androidx.annotation.NonNull;
import androidx.work.Data;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import androidx.work.ForegroundInfo;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.IOException;
import java.util.concurrent.ExecutionException;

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

    private int notificationId;

    public DownloadWorker(
        @NonNull Context context,
        @NonNull WorkerParameters params
    ) {
        super(context, params);

        notificationId = Math.abs(getId().hashCode());
        if (notificationId == 0) {
            notificationId = 2401;
        }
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
                false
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

        if (!url.startsWith("https://") && !url.startsWith("http://")) {
            return failed("Invalid download URL.");
        }

        File directory = getApplicationContext()
            .getExternalFilesDir(Environment.DIRECTORY_MOVIES);

        if (directory == null) {
            return failed("Download storage is unavailable.");
        }

        if (!directory.exists() && !directory.mkdirs()) {
            return failed("Unable to create download folder.");
        }

        File output;

        try {
            File safeDirectory = directory.getCanonicalFile();
            output = new File(safeDirectory, fileName).getCanonicalFile();

            String allowedPrefix =
                safeDirectory.getPath() + File.separator;

            if (!output.getPath().startsWith(allowedPrefix)) {
                return failed("Invalid file name.");
            }

        } catch (Exception e) {
            return failed("Invalid download file path.");
        }

        long downloadedBytes = 0;
        long totalBytes = -1;

        try {
            updateNotification(title, 0);

            if (isStopped()) {
                return Result.failure();
            }

            long existingBytes = output.exists()
                ? output.length()
                : 0;

            OkHttpClient client = new OkHttpClient.Builder()
                .followRedirects(true)
                .followSslRedirects(true)
                .connectTimeout(30, java.util.concurrent.TimeUnit.SECONDS)
                .readTimeout(60, java.util.concurrent.TimeUnit.SECONDS)
                .writeTimeout(60, java.util.concurrent.TimeUnit.SECONDS)
                .build();

            Request.Builder requestBuilder = new Request.Builder()
                .url(url)
                .header("User-Agent", "ChitroBari-Android/1.0");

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
                    output.delete();
                    return failed(
                        "The download link rejected the resume request. Please start again."
                    );
                }

                if (responseCode >= 400 && responseCode < 500) {
                    return failed(
                        "Server rejected the download. HTTP " + responseCode
                    );
                }

                if (responseCode >= 500) {
                    return Result.retry();
                }

                if (!response.isSuccessful()) {
                    return failed(
                        "Unexpected server response: HTTP " + responseCode
                    );
                }

                ResponseBody body = response.body();

                if (body == null) {
                    return failed("The server returned an empty response.");
                }

                boolean append =
                    existingBytes > 0 && responseCode == 206;

                if (!append) {
                    existingBytes = 0;
                }

                long responseBytes = body.contentLength();

                totalBytes = responseBytes > 0
                    ? existingBytes + responseBytes
                    : -1;

                downloadedBytes = existingBytes;

                int lastProgress = -1;

                try (
                    InputStream input = body.byteStream();
                    FileOutputStream outputStream =
                        new FileOutputStream(output, append)
                ) {
                    byte[] buffer = new byte[64 * 1024];
                    int count;

                    while ((count = input.read(buffer)) != -1) {

                        if (isStopped()) {
                            outputStream.flush();
                            return Result.failure();
                        }

                        outputStream.write(buffer, 0, count);
                        downloadedBytes += count;

                        int progress = totalBytes > 0
                            ? (int) Math.min(
                                99,
                                (downloadedBytes * 100) / totalBytes
                            )
                            : 0;

                        Data progressData = new Data.Builder()
                            .putInt(KEY_PROGRESS, progress)
                            .putLong(
                                "downloadedBytes",
                                downloadedBytes
                            )
                            .putLong("totalBytes", totalBytes)
                            .build();

                        setProgressAsync(progressData);

                        if (progress != lastProgress) {
                            updateNotification(title, progress);
                            lastProgress = progress;
                        }
                    }

                    outputStream.flush();
                }
            }

            if (!output.exists() || output.length() <= 0) {
                return failed("Downloaded file is empty.");
            }

            if (totalBytes > 0 && output.length() < totalBytes) {
                return Result.retry();
            }

            NotificationManager manager =
                (NotificationManager) getApplicationContext()
                    .getSystemService(Context.NOTIFICATION_SERVICE);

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
                .putString("savedPath", output.getAbsolutePath())
                .putString(KEY_TITLE, title)
                .putInt(KEY_PROGRESS, 100)
                .putLong("downloadedBytes", output.length())
                .putLong("totalBytes", output.length())
                .build();

            return Result.success(result);

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return Result.failure();

        } catch (ExecutionException e) {
            return failed("Unable to start download notification.");

        } catch (IOException e) {
            if (isStopped()) {
                return Result.failure();
            }

            return Result.retry();

        } catch (Exception e) {
            if (isStopped()) {
                return Result.failure();
            }

            return failed(
                "Download error: " +
                (e.getMessage() == null
                    ? "Unknown error"
                    : e.getMessage())
            );
        }
    }
}
