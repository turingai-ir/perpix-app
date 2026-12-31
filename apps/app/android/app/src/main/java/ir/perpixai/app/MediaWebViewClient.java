package ir.perpixai.app;

import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Serves the media library to the page at `/_perpix_media_/<design id>/<media id>?start=<byte>&end=<byte>`. The range
 * is in the address and not in a `Range` header, as Capacitor and the WebView count those in 32 bits and break on files
 * over 2 GB. Without `start` the address is one a `<video>` element can play, for files the WebView can count.
 */
final class MediaWebViewClient extends BridgeWebViewClient {

    private static final String PATH = "/_perpix_media_/";
    private static final Pattern RANGE = Pattern.compile("bytes=([0-9]{1,12})-([0-9]{0,12})");

    private static final String WORK = "work/";

    private final MediaLibrary media;
    private final MediaLibrary work;
    private final String origin;

    MediaWebViewClient(Bridge bridge, MediaLibrary media, MediaLibrary work) {
        super(bridge);
        this.media = media;
        this.work = work;
        origin = bridge.getLocalUrl();
    }

    @Override
    public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        Uri url = request.getUrl();
        String path = url.getPath();
        if (path == null || !path.startsWith(PATH) || !origin.equals(url.getScheme() + "://" + url.getAuthority())) {
            return super.shouldInterceptRequest(view, request);
        }
        // Data for the app's own code, never a page of its own.
        if (request.isForMainFrame() || !"GET".equals(request.getMethod())) return empty(403, "Forbidden");
        String asked = path.substring(PATH.length());
        boolean passing = asked.startsWith(WORK);
        MediaLibrary library = passing ? work : media;
        String file = passing ? asked.substring(WORK.length()) : asked;
        try {
            if (url.getQueryParameter("start") == null) return playable(library, file, request.getRequestHeaders().get("Range"));
            long start = Long.parseLong(String.valueOf(url.getQueryParameter("start")));
            long end = Long.parseLong(String.valueOf(url.getQueryParameter("end")));
            InputStream body = library.open(file, start, end);
            return response(200, "OK", body);
        } catch (IOException | NumberFormatException error) {
            return empty(404, "Not Found");
        }
    }

    /** From the file's start to the end of the range: the WebView itself skips to where the range starts. */
    private WebResourceResponse playable(MediaLibrary library, String file, String range) throws IOException {
        long size = library.file(file).length();
        if (size == 0 || size > Integer.MAX_VALUE) throw new IOException("Not a file the WebView can play");
        Matcher asked = RANGE.matcher(String.valueOf(range));
        if (!asked.matches()) return new WebResourceResponse("video/mp4", null, 200, "OK", Map.of("Accept-Ranges", "bytes"), library.open(file, 0, size));
        long start = Long.parseLong(asked.group(1));
        long end = asked.group(2).isEmpty() ? size - 1 : Math.min(size - 1, Long.parseLong(asked.group(2)));
        if (start > end) return empty(416, "Range Not Satisfiable");
        InputStream body = library.open(file, 0, end + 1);
        Map<String, String> headers = Map.of(
            "Accept-Ranges", "bytes",
            "Cache-Control", "no-store",
            "Content-Range", "bytes " + start + "-" + end + "/" + size
        );
        return new WebResourceResponse("video/mp4", null, 206, "Partial Content", headers, body);
    }

    private static WebResourceResponse empty(int status, String reason) {
        return response(status, reason, new ByteArrayInputStream(new byte[0]));
    }

    private static WebResourceResponse response(int status, String reason, InputStream body) {
        Map<String, String> headers = Map.of("Cache-Control", "no-store", "X-Content-Type-Options", "nosniff");
        return new WebResourceResponse("application/octet-stream", null, status, reason, headers, body);
    }
}
