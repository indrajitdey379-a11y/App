
package com.chitrobari.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.work.WorkManager;

import java.util.UUID;

public final class DownloadNotification {

    public static final String CHANNEL_ID = "chitrobari_downloads";
    public static final int NOTIFICATION_ID = 2401;

    private DownloadNotification() {}

    public static void createChannel(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "ChitroBari Downloads",
                NotificationManager.IMPORTANCE_LOW
            );

            channel.setDescription(
                "Shows the progress of ChitroBari downloads"
            );

            NotificationManager manager =
                context.getSystemService(NotificationManager.class);

            if (manager != null) {
                manager.createNotificationChannel(channel);
            }
        }
    }

    private static PendingIntent getOpenAppIntent(Context context) {
        Intent intent = new Intent(context, MainActivity.class);

        intent.setAction(Intent.ACTION_VIEW);
        intent.setData(Uri.parse("chitrobari://downloads"));
        intent.addFlags(
            Intent.FLAG_ACTIVITY_CLEAR_TOP |
            Intent.FLAG_ACTIVITY_SINGLE_TOP
        );

        int flags = PendingIntent.FLAG_UPDATE_CURRENT;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }

        return PendingIntent.getActivity(
            context,
            2403,
            intent,
            flags
        );
    }

    public static Notification build(
        Context context,
        String title,
        int progress,
        boolean completed
    ) {
        return build(
            context,
            title,
            progress,
            completed,
            null
        );
    }

    public static Notification build(
        Context context,
        String title,
        int progress,
        boolean completed,
        UUID workId
    ) {
        createChannel(context);

        String displayTitle =
            title == null || title.trim().isEmpty()
                ? "ChitroBari"
                : title;

        NotificationCompat.Builder builder =
            new NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(android.R.drawable.stat_sys_download)
                .setContentTitle(
                    completed ? "Download complete" : "Downloading"
                )
                .setContentText(displayTitle)
                .setContentIntent(getOpenAppIntent(context))
                .setAutoCancel(completed)
                .setOnlyAlertOnce(true)
                .setOngoing(!completed)
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .setCategory(NotificationCompat.CATEGORY_PROGRESS);

        if (completed) {
            builder.setProgress(0, 0, false);
        } else {
            builder.setProgress(
                100,
                Math.max(0, Math.min(100, progress)),
                false
            );

            if (workId != null) {
                PendingIntent cancelIntent =
                    WorkManager.getInstance(context)
                        .createCancelPendingIntent(workId);

                builder.addAction(
                    android.R.drawable.ic_menu_close_clear_cancel,
                    "Cancel",
                    cancelIntent
                );
            }
        }

        return builder.build();
    }
}
