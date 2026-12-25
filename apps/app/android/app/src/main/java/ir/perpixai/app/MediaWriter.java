package ir.perpixai.app;

import android.net.Uri;
import android.webkit.WebView;
import androidx.annotation.NonNull;
import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebMessageCompat;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Takes a file from the page as raw bytes, a piece at a time (`window.perpixMedia`): "open:<size>:<path>", then pieces,
 * then "close". Each is answered with "ok" or "error:<why>", so the page sends no more than was written; "error:full"
 * means the phone has no room. A path that starts with "work/" is a file on its way through, not of the library. The file gets its name only once it is whole.
 */
final class MediaWriter implements WebViewCompat.WebMessageListener {

    private static final String FULL = "full";
    /** With less than this left, a write that failed did so for want of room. */
    private static final long NO_ROOM = 16L * 1024 * 1024;

    private static final String WORK = "work/";

    private final MediaLibrary media;
    private final MediaLibrary work;
    private final ExecutorService disk = Executors.newSingleThreadExecutor();
    private FileOutputStream output;
    private File part;
    private File target;

    private MediaWriter(MediaLibrary media, MediaLibrary work) {
        this.media = media;
        this.work = work;
    }

    static void attach(WebView webView, String origin, MediaLibrary media, MediaLibrary work) {
        if (
            !WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER) ||
            !WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_ARRAY_BUFFER)
        ) return;
        MediaWriter writer = new MediaWriter(media, work);
        writer.disk.execute(media::removeParts);
        WebViewCompat.addWebMessageListener(webView, "perpixMedia", Set.of(origin), writer);
    }

    @Override
    public void onPostMessage(
        @NonNull WebView view,
        @NonNull WebMessageCompat message,
        @NonNull Uri sourceOrigin,
        boolean isMainFrame,
        @NonNull JavaScriptReplyProxy reply
    ) {
        if (!isMainFrame) return;
        byte[] bytes = message.getType() == WebMessageCompat.TYPE_ARRAY_BUFFER ? message.getArrayBuffer() : null;
        String command = bytes == null ? message.getData() : null;
        disk.execute(() -> {
            String answer;
            try {
                if (bytes != null) write(bytes);
                else run(String.valueOf(command));
                answer = "ok";
            } catch (IOException error) {
                discard();
                answer = "error:" + error.getMessage();
            }
            String result = answer;
            view.post(() -> reply.postMessage(result));
        });
    }

    private void run(String command) throws IOException {
        if (command.startsWith("open:")) {
            discard();
            String[] request = command.split(":", 3);
            if (request.length != 3 || !request[1].matches("[0-9]{1,15}")) throw new IOException("Unknown command");
            boolean passing = request[2].startsWith(WORK);
            MediaLibrary library = passing ? work : media;
            String path = passing ? request[2].substring(WORK.length()) : request[2];
            if (!library.hasRoomFor(Long.parseLong(request[1]))) throw new IOException(FULL);
            target = library.file(path);
            part = library.part(path);
            output = new FileOutputStream(part);
        } else if (command.equals("close") && output != null) {
            output.getFD().sync();
            output.close();
            output = null;
            if (!part.renameTo(target)) throw new IOException("Could not name the file");
        } else {
            throw new IOException("Unknown command");
        }
    }

    private void write(byte[] bytes) throws IOException {
        if (output == null) throw new IOException("No open file");
        try {
            output.write(bytes);
        } catch (IOException error) {
            throw part.getUsableSpace() < NO_ROOM ? new IOException(FULL, error) : error;
        }
    }

    private void discard() {
        try {
            if (output != null) output.close();
        } catch (IOException ignored) {
            // It is thrown away all the same.
        }
        output = null;
        if (part != null) part.delete();
    }
}
