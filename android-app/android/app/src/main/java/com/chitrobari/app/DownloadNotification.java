
package com.chitrobari.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.os.Build;

import androidx.core.app.NotificationCompat;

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

    public static Notification build(
        Context context,
        String title,
        int progress,
        boolean completed
    ) {
        createChannel(context);

        NotificationCompat.Builder builder =
            new NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(android.R.drawable.stat_sys_download)
                .setContentTitle(
                    completed ? "Download complete" : "Downloading"
                )
                .setContentText(
                    title == null ? "ChitroBari" : title
                )
                .setOnlyAlertOnce(true)
                .setOngoing(!completed)
                .setPriority(NotificationCompat.PRIORITY_LOW);

        if (completed) {
            builder.setProgress(0, 0, false);
        } else {
            builder.setProgress(100, Math.max(0, progress), false);
        }

        return builder.build();
    }
}
