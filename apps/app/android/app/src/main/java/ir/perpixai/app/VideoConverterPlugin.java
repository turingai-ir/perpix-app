package ir.perpixai.app;

import android.net.Uri;
import androidx.annotation.NonNull;
import androidx.annotation.OptIn;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MimeTypes;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.transformer.Composition;
import androidx.media3.transformer.EditedMediaItem;
import androidx.media3.transformer.EditedMediaItemSequence;
import androidx.media3.transformer.ExportException;
import androidx.media3.transformer.ExportResult;
import androidx.media3.transformer.Transformer;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.IOException;

/**
 * Turns a video the WebView cannot decode into an MP4 it can (H.264 and AAC) with the phone's own codecs, many times
 * faster than ffmpeg compiled for the web and without holding the file in memory. What is H.264 already is only
 * repacked.
 */
@CapacitorPlugin(name = "VideoConverter")
@OptIn(markerClass = UnstableApi.class)
public class VideoConverterPlugin extends Plugin {

    private static final String WORK = "work/";

    private MediaLibrary media;
    private MediaLibrary work;

    @Override
    public void load() {
        media = MediaLibrary.of(getContext());
        work = MediaLibrary.workOf(getContext());
        // Whatever the last run was closed in the middle of.
        getBridge().execute(() -> {
            try {
                work.remove(null, null);
            } catch (IOException ignored) {
                // Android clears the cache when it needs the room.
            }
        });
    }

    /** Converts `input` (of the library, or "work/<job>/<name>") to `<job>/<output>` of the work folder. */
    @PluginMethod
    public void convert(PluginCall call) {
        String input = call.getString("input");
        String output = call.getString("output");
        boolean soundOnly = Boolean.TRUE.equals(call.getBoolean("soundOnly", false));
        if (input == null || output == null) {
            call.reject("input and output are required");
            return;
        }
        try {
            File source = input.startsWith(WORK) ? work.file(input.substring(WORK.length())) : media.file(input);
            if (source.length() == 0) throw new IOException("Nothing to convert");
            // Named as unfinished until it is done, which also makes its folder.
            File part = work.part(output);
            File target = work.file(output);
            getActivity().runOnUiThread(() -> start(call, source, part, target, soundOnly));
        } catch (IOException error) {
            call.reject(error.getMessage(), error);
        }
    }

    private void start(PluginCall call, File source, File part, File target, boolean soundOnly) {
        try {
            EditedMediaItem item = new EditedMediaItem.Builder(MediaItem.fromUri(Uri.fromFile(source)))
                .setRemoveVideo(soundOnly)
                .build();
            // The tracks are taken from the file: asked for by name, a video without sound would be given silence.
            // The studio works in standard range, so an HDR recording is brought to it once, here.
            Composition composition = new Composition.Builder(new EditedMediaItemSequence.Builder(item).build())
                .setHdrMode(Composition.HDR_MODE_TONE_MAP_HDR_TO_SDR_USING_OPEN_GL)
                .build();
            Transformer.Builder transformer = new Transformer.Builder(getContext()).setAudioMimeType(MimeTypes.AUDIO_AAC);
            if (!soundOnly) transformer.setVideoMimeType(MimeTypes.VIDEO_H264);
            transformer
                .addListener(
                    new Transformer.Listener() {
                        @Override
                        public void onCompleted(@NonNull Composition done, @NonNull ExportResult result) {
                            if (part.renameTo(target)) call.resolve(new JSObject().put("size", target.length()));
                            else call.reject("Could not name the file");
                        }

                        @Override
                        public void onError(
                            @NonNull Composition failed,
                            @NonNull ExportResult result,
                            @NonNull ExportException error
                        ) {
                            part.delete();
                            call.reject(error.getErrorCodeName(), error);
                        }
                    }
                )
                .build()
                .start(composition, part.getPath());
        } catch (RuntimeException error) {
            part.delete();
            call.reject("Could not start converting", error);
        }
    }

    /** Removes the files of one job. */
    @PluginMethod
    public void discard(PluginCall call) {
        String job = call.getString("job");
        if (job == null) {
            call.reject("job is required");
            return;
        }
        try {
            work.remove(job, null);
            call.resolve();
        } catch (IOException error) {
            call.reject(error.getMessage(), error);
        }
    }
}
