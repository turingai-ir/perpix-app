package ir.perpixai.app;

import android.os.Bundle;
import android.os.SystemClock;
import android.view.ViewGroup;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {

    private static final long CRASH_LOOP_MS = 10_000;
    /** Outlives the activity, which every restart replaces. */
    private static long lastRestart = -CRASH_LOOP_MS;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(DeviceFilesPlugin.class);
        registerPlugin(CookieStorePlugin.class);
        registerPlugin(ExternalBrowserPlugin.class);
        registerPlugin(MediaLibraryPlugin.class);
        registerPlugin(VideoConverterPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        getBridge().getWebView().setWebChromeClient(new FullscreenChromeClient(getBridge()));
        getBridge().addWebViewListener(new RestartWithNewWebView());
        MediaLibrary media = MediaLibrary.of(this);
        MediaLibrary work = MediaLibrary.workOf(this);
        getBridge().setWebViewClient(new MediaWebViewClient(getBridge(), media, work));
        MediaWriter.attach(getBridge().getWebView(), getBridge().getLocalUrl(), media, work);
    }

    /** Android may end the WebView's process to free memory. Unhandled, that closes the whole app. */
    private class RestartWithNewWebView extends WebViewListener {

        @Override
        public boolean onRenderProcessGone(WebView webView, RenderProcessGoneDetail detail) {
            long now = SystemClock.elapsedRealtime();
            // A page that breaks its process again at once would restart forever; let Android close the app.
            if (now - lastRestart < CRASH_LOOP_MS) return false;
            lastRestart = now;
            if (webView.getParent() instanceof ViewGroup parent) parent.removeView(webView);
            recreate();
            return true;
        }
    }
}
