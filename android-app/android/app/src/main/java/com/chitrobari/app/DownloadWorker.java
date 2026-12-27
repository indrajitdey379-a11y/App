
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

    private int notificationId;

    public DownloadWorker(
        @NonNull Context context,
        @NonNull WorkerParameters params
    ) {
        super(context, params);

        notificationId = Math.abs(getId().hashCode());
        if (notificationId == 0) notificationId = 2401;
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

    @NonNull
    @Override
    public Result doWork() {

        String url = getInputData().getString(KEY_URL);
        String fileName = getInputData().getString(KEY_FILE_NAME);
        String title = getInputData().getString(KEY_TITLE);

        if (url == null || fileName == null) {
            return Result.failure();
        }

        File directory = getApplicationContext()
            .getExternalFilesDir(Environment.DIRECTORY_MOVIES);

        if (directory == null) {
            return Result.failure();
        }

        if (!directory.exists() && !directory.mkdirs()) {
            return Result.failure();
        }

        File output = new File(directory, fileName);

        long finalDownloadedBytes = 0;
        long finalTotalBytes = 0;

        try {
            updateNotification(title, 0);

            // Continue from an existing partial file, if available.
            long existingBytes = output.exists()
                ? output.length()
                : 0;

            OkHttpClient client = new OkHttpClient.Builder()
                .build();

            Request.Builder requestBuilder = new Request.Builder()
                .url(url);

            if (existingBytes > 0) {
                requestBuilder.header(
                    "Range",
                    "bytes=" + existingBytes + "-"
                );
            }

            try (Response response = client.newCall(
                    requestBuilder.build()
                ).execute()) {

                if (response.code() == 416) {
                    // The server rejected the resume position.
                    output.delete();
                    return Result.retry();
                }

                if (!response.isSuccessful()) {
                    return Result.retry();
                }

                ResponseBody body = response.body();

                if (body == null) {
                    return Result.failure();
                }

                // Append only when the server confirms partial content.
                boolean append = existingBytes > 0
                    && response.code() == 206;

                if (!append) {
                    existingBytes = 0;
                }

                long responseBytes = body.contentLength();
                long totalBytes = responseBytes > 0
                    ? existingBytes + responseBytes
                    : -1;

                long downloadedBytes = existingBytes;

                finalDownloadedBytes = downloadedBytes;
                finalTotalBytes = totalBytes;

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

                            // Keep the partial file for a later resume.
                            return Result.failure();
                        }

                        outputStream.write(buffer, 0, count);

                        downloadedBytes += count;
                        finalDownloadedBytes = downloadedBytes;

                        int progress = totalBytes > 0
                            ? (int) Math.min(
                                100,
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

            return Result.success(
                new Data.Builder()
                    .putString("savedPath", output.getAbsolutePath())
                    .putString(KEY_TITLE, title)
                    .putInt(KEY_PROGRESS, 100)
                    .putLong(
                        "downloadedBytes",
                        finalDownloadedBytes
                    )
                    .putLong("totalBytes", finalTotalBytes)
                    .build()
            );

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return Result.failure();

        } catch (ExecutionException e) {
            return Result.failure();

        } catch (Exception e) {
            // Preserve partial data so a retry can attempt to resume.
            return Result.retry();
        }
    }
}
