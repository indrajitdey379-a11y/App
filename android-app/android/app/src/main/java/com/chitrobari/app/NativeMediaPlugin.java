
package com.chitrobari.app;

import android.app.Dialog;
import android.view.Window;
import android.view.ViewGroup;
import android.widget.FrameLayout;

import androidx.media3.common.MediaItem;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.ui.PlayerView;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "NativeMedia")
public class NativeMediaPlugin extends Plugin {

    private ExoPlayer player;
    private Dialog playerDialog;

    @PluginMethod
    public void openStream(PluginCall call) {
        String url = call.getString("url");
        String title = call.getString("title", "ChitroBari");
        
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
                playerDialog.getWindow().setLayout(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
                );

                player = new ExoPlayer.Builder(getActivity()).build();
                playerView.setPlayer(player);

                player.setMediaItem(MediaItem.fromUri(url));
                player.prepare();
                player.play();

                playerDialog.setOnDismissListener(dialog -> closePlayer());
                playerDialog.show();

                call.resolve();

            } catch (Exception e) {
                closePlayer();
                call.reject("Unable to start video player", e);
            }
        });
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
