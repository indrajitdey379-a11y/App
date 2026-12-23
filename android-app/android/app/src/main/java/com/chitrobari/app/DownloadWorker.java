
package com.chitrobari.app;

import android.content.Context;
import android.os.Environment;

import androidx.annotation.NonNull;
import androidx.work.Data;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;

import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import okhttp3.ResponseBody;

public class DownloadWorker extends Worker {

    public static final String KEY_URL = "url";
    public static final String KEY_FILE_NAME = "fileName";
    public static final String KEY_TITLE = "title";
    public static final String KEY_PROGRESS = "progress";

    public DownloadWorker(
        @NonNull Context context,
        @NonNull WorkerParameters params
    ) {
        super(context, params);
    }

    @NonNull
    @Override
    public Result doWork() {
        String url = getInputData().getString(KEY_URL);
        String fileName = getInputData().getString(KEY_FILE_NAME);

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

        OkHttpClient client = new OkHttpClient.Builder()
            .build();

        Request request = new Request.Builder()
            .url(url)
            .build();

        try (Response response = client.newCall(request).execute()) {

            if (!response.isSuccessful()) {
                return Result.retry();
            }

            ResponseBody body = response.body();

            if (body == null) {
                return Result.failure();
            }

            long totalBytes = body.contentLength();
            long downloadedBytes = 0;

            try (
                InputStream input = body.byteStream();
                FileOutputStream outputStream =
                    new FileOutputStream(output, false)
            ) {
                byte[] buffer = new byte[64 * 1024];
                int count;

                while ((count = input.read(buffer)) != -1) {

                    if (isStopped()) {
                        outputStream.flush();
                        output.delete();
                        return Result.failure();
                    }

                    outputStream.write(buffer, 0, count);
                    downloadedBytes += count;

                    int progress = totalBytes > 0
                        ? (int) ((downloadedBytes * 100) / totalBytes)
                        : 0;

                    Data progressData = new Data.Builder()
                        .putInt(KEY_PROGRESS, progress)
                        .putLong("downloadedBytes", downloadedBytes)
                        .putLong("totalBytes", totalBytes)
                        .build();

                    setProgressAsync(progressData);
                }

                outputStream.flush();
            }

            return Result.success(
                new Data.Builder()
                    .putString("savedPath", output.getAbsolutePath())
                    .putString(KEY_TITLE, getInputData().getString(KEY_TITLE))
                    .putInt(KEY_PROGRESS, 100)
                    .build()
            );

        } catch (Exception e) {
            output.delete();
            return Result.retry();
        }
    }
}
