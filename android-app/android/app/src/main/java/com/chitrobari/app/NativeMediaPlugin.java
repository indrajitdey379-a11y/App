
package com.chitrobari.app;

import android.app.Dialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Environment;
import android.view.Window;
import android.view.ViewGroup;
import android.widget.FrameLayout;

import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.media3.common.MediaItem;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.ui.PlayerView;
import androidx.work.Data;
import androidx.work.ExistingWorkPolicy;
import androidx.work.OneTimeWorkRequest;
import androidx.work.WorkInfo;
import androidx.work.WorkManager;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@CapacitorPlugin(name = "NativeMedia")
public class NativeMediaPlugin extends Plugin {

    private static final String PREFS_NAME = "chitrobari_download_state";
    private static final String PAUSED_PREFIX = "paused_";
    private static final String RESUMED_PREFIX = "resumed_";

    private ExoPlayer player;
    private Dialog playerDialog;

    private SharedPreferences getDownloadPrefs() {
        return getContext().getSharedPreferences(
            PREFS_NAME,
            android.content.Context.MODE_PRIVATE
        );
    }

    @PluginMethod
    public void openStream(PluginCall call) {
        String url = call.getString("url");

        if (url == null || url.trim().isEmpty()) {
            call.reject("Stream URL is missing");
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

                playerDialog.setOnDismissListener(dialog -> releasePlayer());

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
        String title = call.getString("title", "ChitroBari");
        String fileName = call.getString("fileName");

        if (url == null || url.trim().isEmpty()
                || fileName == null || fileName.trim().isEmpty()) {
            call.reject("Download URL or file name is missing");
            return;
        }

        Data input = new Data.Builder()
            .putString(DownloadWorker.KEY_URL, url)
            .putString(DownloadWorker.KEY_FILE_NAME, fileName)
            .putString(DownloadWorker.KEY_TITLE, title)
            .build();

        OneTimeWorkRequest request =
            new OneTimeWorkRequest.Builder(DownloadWorker.class)
                .setInputData(input)
                .addTag("chitrobari_download")
                .addTag("cb_title:" + title)
                .addTag("cb_filename:" + fileName)
                .build();

        WorkManager.getInstance(getContext()).enqueue(request);

        JSObject result = new JSObject();
        result.put("downloadId", request.getId().toString());
        call.resolve(result);
    }

    @PluginMethod
    public void getDownloads(PluginCall call) {
        WorkManager workManager = WorkManager.getInstance(getContext());

        workManager.getWorkInfosByTag("chitrobari_download")
            .addListener(() -> {
                try {
                    List<WorkInfo> infos =
                        workManager.getWorkInfosByTag("chitrobari_download").get();

                    JSArray downloads = new JSArray();
                    SharedPreferences prefs = getDownloadPrefs();

                    for (WorkInfo info : infos) {
                        String id = info.getId().toString();

                        // Hide the old record after a resumed task is created.
                        if (prefs.getBoolean(RESUMED_PREFIX + id, false)) {
                            continue;
                        }

                        Set<String> tags = info.getTags();

                        String title = "ChitroBari";
                        String fileName = "";

                        for (String tag : tags) {
                            if (tag.startsWith("cb_title:")) {
                                title = tag.substring("cb_title:".length());
                            } else if (tag.startsWith("cb_filename:")) {
                                fileName = tag.substring("cb_filename:".length());
                            }
                        }

                        Data progress = info.getProgress();
                        Data output = info.getOutputData();

                        String savedPath = output.getString("savedPath");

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
                                status = prefs.getBoolean(PAUSED_PREFIX + id, false)
                                    ? "paused"
                                    : "cancelled";
                                break;

                            case FAILED:
                                status = "failed";
                                break;

                            default:
                                status = "queued";
                                break;
                        }

                        JSObject item = new JSObject();
                        item.put("id", id);
                        item.put("title", title);
                        item.put("fileName", fileName);
                        item.put("status", status);

                        int progressPercent =
                            info.getState() == WorkInfo.State.SUCCEEDED
                                ? 100
                                : progress.getInt(
                                    DownloadWorker.KEY_PROGRESS,
                                    0
                                );

                        item.put("progress", progressPercent);
                        item.put("downloadedBytes", downloadedBytes);
                        item.put("totalBytes", totalBytes);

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

    @PluginMethod
    public void openDownloadedFile(PluginCall call) {
        String savedPath = call.getString("savedPath");

        if (savedPath == null || savedPath.trim().isEmpty()) {
            call.reject("Downloaded file path is missing");
            return;
        }

        try {
            File moviesDirectory =
                getContext().getExternalFilesDir(Environment.DIRECTORY_MOVIES);

            if (moviesDirectory == null) {
                call.reject("Download directory is unavailable");
                return;
            }

            File file = new File(savedPath).getCanonicalFile();
            File allowedDirectory = moviesDirectory.getCanonicalFile();

            String allowedPath = allowedDirectory.getPath() + File.separator;

            if (!file.getPath().startsWith(allowedPath)) {
                call.reject("Invalid download file location");
                return;
            }

            if (!file.exists() || !file.isFile()) {
                call.reject("Downloaded file not found");
                return;
            }

            Uri uri = FileProvider.getUriForFile(
                getContext(),
                getContext().getPackageName() + ".fileprovider",
                file
            );

            String extension = "";
            String name = file.getName();
            int dot = name.lastIndexOf(".");

            if (dot >= 0) {
                extension = name.substring(dot + 1).toLowerCase();
            }

            String mimeType;

            switch (extension) {
                case "mp4":
                case "m4v":
                    mimeType = "video/mp4";
                    break;
                case "mkv":
                    mimeType = "video/x-matroska";
                    break;
                case "webm":
                    mimeType = "video/webm";
                    break;
                case "avi":
                    mimeType = "video/x-msvideo";
                    break;
                case "mov":
                    mimeType = "video/quicktime";
                    break;
                default:
                    mimeType = "video/*";
                    break;
            }

            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(uri, mimeType);
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

            getActivity().startActivity(
                Intent.createChooser(intent, "Open with")
            );

            call.resolve();

        } catch (Exception e) {
            call.reject("Unable to open downloaded file", e);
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
            WorkManager workManager = WorkManager.getInstance(getContext());

            workManager.getWorkInfoById(downloadId).addListener(() -> {
                try {
                    WorkInfo info = workManager.getWorkInfoById(downloadId).get();

                    if (info == null) {
                        call.reject("Download not found");
                        return;
                    }

                    if (info.getState() == WorkInfo.State.SUCCEEDED
                            || info.getState() == WorkInfo.State.FAILED
                            || info.getState() == WorkInfo.State.CANCELLED) {
                        call.reject("This download cannot be paused");
                        return;
                    }

                    getDownloadPrefs().edit()
                        .putBoolean(PAUSED_PREFIX + id, true)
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

        try {
            UUID oldId = UUID.fromString(id);
            WorkManager workManager = WorkManager.getInstance(getContext());

            workManager.getWorkInfoById(oldId).addListener(() -> {
                try {
                    WorkInfo oldInfo = workManager.getWorkInfoById(oldId).get();

                    if (oldInfo == null) {
                        call.reject("Download record not found");
                        return;
                    }

                    boolean wasPaused = getDownloadPrefs().getBoolean(
                        PAUSED_PREFIX + id,
                        false
                    );

                    if (!wasPaused && oldInfo.getState() != WorkInfo.State.FAILED) {
                        call.reject("Only paused or failed downloads can resume");
                        return;
                    }

                    if (oldInfo.getState() != WorkInfo.State.CANCELLED
                            && oldInfo.getState() != WorkInfo.State.FAILED) {
                        call.reject("Download is not ready to resume");
                        return;
                    }

                    Data oldInput = oldInfo.getInputData();

                    String url = oldInput.getString(DownloadWorker.KEY_URL);
                    String fileName = oldInput.getString(DownloadWorker.KEY_FILE_NAME);
                    String title = oldInput.getString(DownloadWorker.KEY_TITLE);

                    if (url == null || fileName == null) {
                        call.reject("Original download information is missing");
                        return;
                    }

                    Data newInput = new Data.Builder()
                        .putString(DownloadWorker.KEY_URL, url)
                        .putString(DownloadWorker.KEY_FILE_NAME, fileName)
                        .putString(DownloadWorker.KEY_TITLE, title)
                        .build();

                    OneTimeWorkRequest request =
                        new OneTimeWorkRequest.Builder(DownloadWorker.class)
                            .setInputData(newInput)
                            .addTag("chitrobari_download")
                            .addTag("cb_title:" + (title == null ? "ChitroBari" : title))
                            .addTag("cb_filename:" + fileName)
                            .build();

                    workManager.enqueueUniqueWork(
                        "cb_resume_" + oldId,
                        ExistingWorkPolicy.REPLACE,
                        request
                    );

                    getDownloadPrefs().edit()
                        .remove(PAUSED_PREFIX + id)
                        .putBoolean(RESUMED_PREFIX + id, true)
                        .apply();

                    JSObject result = new JSObject();
                    result.put("downloadId", request.getId().toString());
                    call.resolve(result);

                } catch (Exception e) {
                    call.reject("Unable to resume download", e);
                }
            }, ContextCompat.getMainExecutor(getContext()));

        } catch (Exception e) {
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

            WorkManager.getInstance(getContext()).cancelWorkById(downloadId);
            call.resolve();

        } catch (Exception e) {
            call.reject("Invalid download ID", e);
        }
    }

    @PluginMethod
    public void saveToGallery(PluginCall call) {
        call.reject("Gallery save support is not implemented yet");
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
