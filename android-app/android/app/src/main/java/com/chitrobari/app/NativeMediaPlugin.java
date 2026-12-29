
package com.chitrobari.app;

import android.app.Dialog;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Environment;
import android.provider.MediaStore;
import android.view.Window;
import android.view.ViewGroup;
import android.widget.FrameLayout;

import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.media3.common.MediaItem;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.ui.PlayerView;
import androidx.work.BackoffPolicy;
import androidx.work.Constraints;
import androidx.work.Data;
import androidx.work.ExistingWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.OneTimeWorkRequest;
import androidx.work.WorkInfo;
import androidx.work.WorkManager;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.OutputStream;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;

@CapacitorPlugin(name = "NativeMedia")
public class NativeMediaPlugin extends Plugin {

    private static final String PREFS_NAME =
        "chitrobari_download_state";

    private static final String API_BASE =
        "https://app-zeta-ebon.vercel.app";

    private static final String PAUSED_PREFIX = "paused_";
    private static final String RESUMED_PREFIX = "resumed_";

    private static final String URL_PREFIX = "download_url_";
    private static final String FILE_PREFIX = "download_filename_";
    private static final String TITLE_PREFIX = "download_title_";
    private static final String FILE_ID_PREFIX = "download_file_id_";

    private static final MediaType JSON_MEDIA_TYPE =
        MediaType.parse("application/json; charset=utf-8");

    private ExoPlayer player;
    private Dialog playerDialog;

    private SharedPreferences getDownloadPrefs() {
        return getContext().getSharedPreferences(
            PREFS_NAME,
            android.content.Context.MODE_PRIVATE
        );
    }

    private Constraints getDownloadConstraints() {
        return new Constraints.Builder()
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .build();
    }

    private OneTimeWorkRequest createDownloadRequest(
        String url,
        String fileName,
        String title
    ) {
        Data input = new Data.Builder()
            .putString(DownloadWorker.KEY_URL, url)
            .putString(DownloadWorker.KEY_FILE_NAME, fileName)
            .putString(DownloadWorker.KEY_TITLE, title)
            .build();

        return new OneTimeWorkRequest.Builder(DownloadWorker.class)
            .setInputData(input)
            .setConstraints(getDownloadConstraints())
            .setBackoffCriteria(
                BackoffPolicy.EXPONENTIAL,
                30,
                TimeUnit.SECONDS
            )
            .addTag("chitrobari_download")
            .addTag("cb_title:" + title)
            .addTag("cb_filename:" + fileName)
            .build();
    }

    private String safeFileName(String fileName) {
        if (fileName == null) {
            return null;
        }

        String safe = fileName
            .replaceAll("[\\\\/:*?\"<>|]", "_")
            .trim();

        if (safe.isEmpty() || safe.equals(".") || safe.equals("..")) {
            return null;
        }

        return safe;
    }

    private String generateFreshDownloadUrl(String fileId)
        throws Exception {

        JSONObject payload = new JSONObject();
        payload.put("fileId", fileId);
        payload.put("action", "download");

        RequestBody body = RequestBody.create(
            payload.toString(),
            JSON_MEDIA_TYPE
        );

        Request request = new Request.Builder()
            .url(API_BASE + "/api/telegram/temporary-link")
            .post(body)
            .header("Accept", "application/json")
            .header("Content-Type", "application/json")
            .build();

        OkHttpClient client = new OkHttpClient.Builder()
            .connectTimeout(25, TimeUnit.SECONDS)
            .readTimeout(35, TimeUnit.SECONDS)
            .writeTimeout(25, TimeUnit.SECONDS)
            .callTimeout(50, TimeUnit.SECONDS)
            .build();

        try (Response response = client.newCall(request).execute()) {

            if (response.body() == null) {
                throw new Exception(
                    "Temporary link server returned an empty response."
                );
            }

            String responseText = response.body().string();

            JSONObject result = new JSONObject(responseText);

            if (!response.isSuccessful()
                    || !result.optBoolean("success", false)) {

                String message = result.optString(
                    "message",
                    "Unable to generate a fresh download link."
                );

                throw new Exception(message);
            }

            String freshUrl = result.optString("url", "");

            if (freshUrl.trim().isEmpty()
                    || (!freshUrl.startsWith("https://")
                        && !freshUrl.startsWith("http://"))) {

                throw new Exception(
                    "Server returned an invalid temporary download link."
                );
            }

            return freshUrl;
        }
    }

    @PluginMethod
    public void openStream(PluginCall call) {
        String url = call.getString("url");

        if (url == null || url.trim().isEmpty()) {
            call.reject("Stream URL is missing");
            return;
        }

        if (!url.startsWith("https://") && !url.startsWith("http://")) {
            call.reject("Invalid stream URL");
            return;
        }

        getActivity().runOnUiThread(() -> {
            try {
                closePlayer();

                playerDialog = new Dialog(getActivity());
                playerDialog.requestWindowFeature(Window.FEATURE_NO_TITLE);

                FrameLayout container = new FrameLayout(getActivity());
                PlayerView playerView = new PlayerView(getActivity());

                container.addView(
                    playerView,
                    new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                    )
                );

                playerDialog.setContentView(container);
                playerDialog.show();

                if (playerDialog.getWindow() != null) {
                    playerDialog.getWindow().setLayout(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                    );
                }

                player = new ExoPlayer.Builder(getActivity()).build();

                playerView.setPlayer(player);
                player.setMediaItem(MediaItem.fromUri(url));
                player.prepare();
                player.play();

                playerDialog.setOnDismissListener(
                    dialog -> releasePlayer()
                );

                call.resolve();

            } catch (Exception e) {
                closePlayer();
                call.reject("Unable to start video player", e);
            }
        });
    }

    @PluginMethod
    public void startDownload(PluginCall call) {
        String url = call.getString("url");
        String fileId = call.getString("fileId");
        String title = call.getString("title", "ChitroBari");
        String fileName = safeFileName(call.getString("fileName"));

        if (url == null || url.trim().isEmpty()) {
            call.reject("Download URL is missing");
            return;
        }

        if (!url.startsWith("https://") && !url.startsWith("http://")) {
            call.reject("Invalid download URL");
            return;
        }

        if (fileId == null || fileId.trim().isEmpty()) {
            call.reject("Original Telegram file ID is missing");
            return;
        }

        if (fileName == null) {
            call.reject("Invalid download file name");
            return;
        }

        if (title == null || title.trim().isEmpty()) {
            title = "ChitroBari";
        }

        try {
            OneTimeWorkRequest request =
                createDownloadRequest(url, fileName, title);

            String downloadId = request.getId().toString();

            getDownloadPrefs().edit()
                .putString(URL_PREFIX + downloadId, url)
                .putString(FILE_PREFIX + downloadId, fileName)
                .putString(TITLE_PREFIX + downloadId, title)
                .putString(FILE_ID_PREFIX + downloadId, fileId)
                .apply();

            WorkManager.getInstance(getContext()).enqueue(request);

            JSObject result = new JSObject();
            result.put("downloadId", downloadId);

            call.resolve(result);

        } catch (Exception e) {
            call.reject("Unable to queue download", e);
        }
    }

    @PluginMethod
    public void getDownloads(PluginCall call) {
        WorkManager workManager =
            WorkManager.getInstance(getContext());

        workManager.getWorkInfosByTag("chitrobari_download")
            .addListener(() -> {
                try {
                    List<WorkInfo> infos =
                        workManager
                            .getWorkInfosByTag("chitrobari_download")
                            .get();

                    JSArray downloads = new JSArray();
                    SharedPreferences prefs = getDownloadPrefs();

                    for (WorkInfo info : infos) {
                        String id = info.getId().toString();

                        if (prefs.getBoolean(
                            RESUMED_PREFIX + id,
                            false
                        )) {
                            continue;
                        }

                        Set<String> tags = info.getTags();

                        String title = "ChitroBari";
                        String fileName = "";

                        for (String tag : tags) {
                            if (tag.startsWith("cb_title:")) {
                                title = tag.substring(
                                    "cb_title:".length()
                                );
                            } else if (tag.startsWith("cb_filename:")) {
                                fileName = tag.substring(
                                    "cb_filename:".length()
                                );
                            }
                        }

                        Data progress = info.getProgress();
                        Data output = info.getOutputData();

                        String savedPath =
                            output.getString("savedPath");

                        long downloadedBytes = output.getLong(
                            "downloadedBytes",
                            progress.getLong("downloadedBytes", 0)
                        );

                        long totalBytes = output.getLong(
                            "totalBytes",
                            progress.getLong("totalBytes", 0)
                        );

                        String status;

                        switch (info.getState()) {
                            case RUNNING:
                                status = "downloading";
                                break;

                            case SUCCEEDED:
                                status = "completed";
                                break;

                            case CANCELLED:
                                status = prefs.getBoolean(
                                    PAUSED_PREFIX + id,
                                    false
                                ) ? "paused" : "cancelled";
                                break;

                            case FAILED:
                                status = "failed";
                                break;

                            case BLOCKED:
                            case ENQUEUED:
                            default:
                                status = "queued";
                                break;
                        }

                        int progressPercent =
                            info.getState() == WorkInfo.State.SUCCEEDED
                                ? 100
                                : progress.getInt(
                                    DownloadWorker.KEY_PROGRESS,
                                    0
                                );

                        JSObject item = new JSObject();

                        item.put("id", id);
                        item.put("title", title);
                        item.put("fileName", fileName);
                        item.put("status", status);
                        item.put("progress", progressPercent);
                        item.put("downloadedBytes", downloadedBytes);
                        item.put("totalBytes", totalBytes);

                        String error = output.getString(
                            DownloadWorker.KEY_ERROR
                        );

                        if (error != null) {
                            item.put("error", error);
                        }

                        if (savedPath != null) {
                            item.put("savedPath", savedPath);
                        }

                        downloads.put(item);
                    }

                    JSObject result = new JSObject();
                    result.put("downloads", downloads);

                    call.resolve(result);

                } catch (Exception e) {
                    call.reject("Unable to read downloads", e);
                }

            }, ContextCompat.getMainExecutor(getContext()));
    }

    /**
     * Returns native download storage information to the React app.
     */
    @PluginMethod
    public void getStorageInfo(PluginCall call) {
        try {
            DownloadStorage.StorageInfo info =
                DownloadStorage.getStorageInfo(getContext());

            JSObject result = new JSObject();

            result.put("usedBytes", info.usedBytes);
            result.put("limitBytes", info.limitBytes);
            result.put("remainingBytes", info.remainingBytes);
            result.put("deviceFreeBytes", info.deviceFreeBytes);
            result.put("deviceTotalBytes", info.deviceTotalBytes);

            result.put(
                "usedFormatted",
                DownloadStorage.formatBytes(info.usedBytes)
            );

            result.put(
                "limitFormatted",
                DownloadStorage.formatBytes(info.limitBytes)
            );

            result.put(
                "remainingFormatted",
                DownloadStorage.formatBytes(info.remainingBytes)
            );

            result.put(
                "deviceFreeFormatted",
                DownloadStorage.formatBytes(info.deviceFreeBytes)
            );

            result.put(
                "deviceTotalFormatted",
                DownloadStorage.formatBytes(info.deviceTotalBytes)
            );

            result.put(
                "hasMinimumFreeSpace",
                info.hasMinimumFreeSpace()
            );

            call.resolve(result);

        } catch (Exception e) {
            call.reject(
                "Unable to read download storage information",
                e
            );
        }
    }

    @PluginMethod
    public void openDownloadedFile(PluginCall call) {
        String savedPath = call.getString("savedPath");

        if (savedPath == null || savedPath.trim().isEmpty()) {
            call.reject("Downloaded file path is missing");
            return;
        }

        try {
            File file = getValidatedDownloadFile(savedPath);

            if (file == null) {
                call.reject("Downloaded file not found or invalid");
                return;
            }

            Uri uri = FileProvider.getUriForFile(
                getContext(),
                getContext().getPackageName() + ".fileprovider",
                file
            );

            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(uri, getMimeType(file));
            intent.addFlags(
                Intent.FLAG_GRANT_READ_URI_PERMISSION
            );

            getActivity().startActivity(
                Intent.createChooser(intent, "Open with")
            );

            call.resolve();

        } catch (Exception e) {
            call.reject("Unable to open downloaded file", e);
        }
    }

    @PluginMethod
    public void saveToGallery(PluginCall call) {
        String savedPath = call.getString("savedPath");

        if (savedPath == null || savedPath.trim().isEmpty()) {
            call.reject("Downloaded file path is missing");
            return;
        }

        Uri destination = null;

        try {
            File source = getValidatedDownloadFile(savedPath);

            if (source == null) {
                call.reject("Downloaded file not found or invalid");
                return;
            }

            ContentValues values = new ContentValues();

            values.put(
                MediaStore.MediaColumns.DISPLAY_NAME,
                source.getName()
            );

            values.put(
                MediaStore.MediaColumns.MIME_TYPE,
                getMimeType(source)
            );

            values.put(
                MediaStore.MediaColumns.RELATIVE_PATH,
                Environment.DIRECTORY_MOVIES + "/ChitroBari"
            );

            values.put(MediaStore.MediaColumns.IS_PENDING, 1);

            destination = getContext()
                .getContentResolver()
                .insert(
                    MediaStore.Video.Media.EXTERNAL_CONTENT_URI,
                    values
                );

            if (destination == null) {
                call.reject("Unable to create Gallery file");
                return;
            }

            try (
                FileInputStream input =
                    new FileInputStream(source);

                OutputStream output =
                    getContext()
                        .getContentResolver()
                        .openOutputStream(destination)
            ) {
                if (output == null) {
                    throw new IllegalStateException(
                        "Gallery output unavailable"
                    );
                }

                byte[] buffer = new byte[64 * 1024];
                int count;

                while ((count = input.read(buffer)) != -1) {
                    output.write(buffer, 0, count);
                }

                output.flush();
            }

            ContentValues completed = new ContentValues();

            completed.put(
                MediaStore.MediaColumns.IS_PENDING,
                0
            );

            getContext().getContentResolver().update(
                destination,
                completed,
                null,
                null
            );

            JSObject result = new JSObject();

            result.put("uri", destination.toString());
            result.put("message", "Saved to Gallery");

            call.resolve(result);

        } catch (Exception e) {
            if (destination != null) {
                getContext().getContentResolver().delete(
                    destination,
                    null,
                    null
                );
            }

            call.reject("Unable to save video to Gallery", e);
        }
    }

    private File getValidatedDownloadFile(
        String savedPath
    ) throws Exception {

        File directory = getContext().getExternalFilesDir(
            Environment.DIRECTORY_MOVIES
        );

        if (directory == null) {
            return null;
        }

        File file = new File(savedPath).getCanonicalFile();
        File allowedDirectory = directory.getCanonicalFile();

        String allowedPath =
            allowedDirectory.getPath() + File.separator;

        if (!file.getPath().startsWith(allowedPath)) {
            return null;
        }

        if (!file.exists() || !file.isFile() || file.length() <= 0) {
            return null;
        }

        return file;
    }

    private String getMimeType(File file) {
        String name = file.getName().toLowerCase();
        int dot = name.lastIndexOf(".");
        String extension =
            dot >= 0 ? name.substring(dot + 1) : "";

        switch (extension) {
            case "mp4":
            case "m4v":
                return "video/mp4";

            case "mkv":
                return "video/x-matroska";

            case "webm":
                return "video/webm";

            case "avi":
                return "video/x-msvideo";

            case "mov":
                return "video/quicktime";

            default:
                return "video/*";
        }
    }

    @PluginMethod
    public void pauseDownload(PluginCall call) {
        String id = call.getString("downloadId");

        if (id == null || id.trim().isEmpty()) {
            call.reject("Download ID is missing");
            return;
        }

        try {
            UUID downloadId = UUID.fromString(id);
            WorkManager workManager =
                WorkManager.getInstance(getContext());

            workManager.getWorkInfoById(downloadId)
                .addListener(() -> {
                    try {
                        WorkInfo info = workManager
                            .getWorkInfoById(downloadId)
                            .get();

                        if (info == null
                                || info.getState() == WorkInfo.State.SUCCEEDED
                                || info.getState() == WorkInfo.State.FAILED
                                || info.getState() == WorkInfo.State.CANCELLED) {

                            call.reject(
                                "This download cannot be paused"
                            );
                            return;
                        }

                        getDownloadPrefs().edit()
                            .putBoolean(
                                PAUSED_PREFIX + id,
                                true
                            )
                            .apply();

                        workManager.cancelWorkById(downloadId);
                        call.resolve();

                    } catch (Exception e) {
                        call.reject("Unable to pause download", e);
                    }

                }, ContextCompat.getMainExecutor(getContext()));

        } catch (Exception e) {
            call.reject("Invalid download ID", e);
        }
    }

    @PluginMethod
    public void resumeDownload(PluginCall call) {
        String id = call.getString("downloadId");

        if (id == null || id.trim().isEmpty()) {
            call.reject("Download ID is missing");
            return;
        }

        call.setKeepAlive(true);

        try {
            UUID oldId = UUID.fromString(id);

            WorkManager workManager =
                WorkManager.getInstance(getContext());

            workManager.getWorkInfoById(oldId)
                .addListener(() -> {
                    try {
                        WorkInfo oldInfo = workManager
                            .getWorkInfoById(oldId)
                            .get();

                        if (oldInfo == null) {
                            call.setKeepAlive(false);
                            call.reject("Download record not found");
                            return;
                        }

                        SharedPreferences prefs =
                            getDownloadPrefs();

                        boolean wasPaused = prefs.getBoolean(
                            PAUSED_PREFIX + id,
                            false
                        );

                        if (!wasPaused
                                && oldInfo.getState() != WorkInfo.State.FAILED) {

                            call.setKeepAlive(false);
                            call.reject(
                                "Only paused or failed downloads can resume"
                            );
                            return;
                        }

                        if (oldInfo.getState() != WorkInfo.State.CANCELLED
                                && oldInfo.getState() != WorkInfo.State.FAILED) {

                            call.setKeepAlive(false);
                            call.reject(
                                "Download is not ready to resume"
                            );
                            return;
                        }

                        String fileId = prefs.getString(
                            FILE_ID_PREFIX + id,
                            null
                        );

                        String fileName = prefs.getString(
                            FILE_PREFIX + id,
                            null
                        );

                        String title = prefs.getString(
                            TITLE_PREFIX + id,
                            "ChitroBari"
                        );

                        if (fileId == null
                                || fileId.trim().isEmpty()
                                || fileName == null) {

                            call.setKeepAlive(false);
                            call.reject(
                                "Original media information is missing. Please start a new download."
                            );
                            return;
                        }

                        /*
                         * Generate a fresh temporary URL away
                         * from the Android main thread.
                         */
                        new Thread(() -> {
                            try {
                                String freshUrl =
                                    generateFreshDownloadUrl(fileId);

                                OneTimeWorkRequest request =
                                    createDownloadRequest(
                                        freshUrl,
                                        fileName,
                                        title
                                    );

                                String newDownloadId =
                                    request.getId().toString();

                                prefs.edit()
                                    .putString(
                                        URL_PREFIX + newDownloadId,
                                        freshUrl
                                    )
                                    .putString(
                                        FILE_PREFIX + newDownloadId,
                                        fileName
                                    )
                                    .putString(
                                        TITLE_PREFIX + newDownloadId,
                                        title
                                    )
                                    .putString(
                                        FILE_ID_PREFIX + newDownloadId,
                                        fileId
                                    )
                                    .remove(PAUSED_PREFIX + id)
                                    .putBoolean(
                                        RESUMED_PREFIX + id,
                                        true
                                    )
                                    .apply();

                                workManager.enqueueUniqueWork(
                                    "cb_resume_" + oldId,
                                    ExistingWorkPolicy.REPLACE,
                                    request
                                );

                                JSObject result = new JSObject();
                                result.put(
                                    "downloadId",
                                    newDownloadId
                                );

                                call.setKeepAlive(false);
                                call.resolve(result);

                            } catch (Exception e) {
                                call.setKeepAlive(false);
                                call.reject(
                                    "Unable to generate a fresh download link: "
                                        + (e.getMessage() == null
                                            ? "Unknown error"
                                            : e.getMessage())
                                );
                            }
                        }).start();

                    } catch (Exception e) {
                        call.setKeepAlive(false);
                        call.reject("Unable to resume download", e);
                    }

                }, ContextCompat.getMainExecutor(getContext()));

        } catch (Exception e) {
            call.setKeepAlive(false);
            call.reject("Invalid download ID", e);
        }
    }

    @PluginMethod
    public void cancelDownload(PluginCall call) {
        String id = call.getString("downloadId");

        if (id == null || id.trim().isEmpty()) {
            call.reject("Download ID is missing");
            return;
        }

        try {
            UUID downloadId = UUID.fromString(id);

            getDownloadPrefs().edit()
                .remove(PAUSED_PREFIX + id)
                .apply();

            WorkManager.getInstance(getContext())
                .cancelWorkById(downloadId);

            call.resolve();

        } catch (Exception e) {
            call.reject("Invalid download ID", e);
        }
    }

    private void releasePlayer() {
        if (player != null) {
            player.release();
            player = null;
        }

        playerDialog = null;
    }

    private void closePlayer() {
        if (player != null) {
            player.release();
            player = null;
        }

        if (playerDialog != null && playerDialog.isShowing()) {
            playerDialog.dismiss();
        }

        playerDialog = null;
    }
}
