package ir.perpixai.app;

import android.app.Activity;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebChromeClient;

/** Lets a video fill the screen and hides WebView's own poster. Capacitor's own client turns every such request down. */
public class FullscreenChromeClient extends BridgeWebChromeClient {

    private final Activity activity;
    private View fullscreenView;
    private CustomViewCallback fullscreenCallback;

    public FullscreenChromeClient(Bridge bridge) {
        super(bridge);
        this.activity = bridge.getActivity();
    }

    /** Clear, in place of the grey play picture WebView stretches over a video that has not started. */
    @Override
    public Bitmap getDefaultVideoPoster() {
        return Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888);
    }

    @Override
    public void onShowCustomView(View view, CustomViewCallback callback) {
        if (fullscreenView != null) {
            callback.onCustomViewHidden();
            return;
        }
        fullscreenView = view;
        fullscreenCallback = callback;
        view.setBackgroundColor(Color.BLACK);
        root().addView(view, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        WindowInsetsControllerCompat bars = bars();
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.systemBars());
    }

    @Override
    public void onHideCustomView() {
        if (fullscreenView == null) return;
        root().removeView(fullscreenView);
        bars().show(WindowInsetsCompat.Type.systemBars());
        fullscreenCallback.onCustomViewHidden();
        fullscreenView = null;
        fullscreenCallback = null;
    }

    private ViewGroup root() {
        return (ViewGroup) activity.getWindow().getDecorView();
    }

    private WindowInsetsControllerCompat bars() {
        Window window = activity.getWindow();
        return WindowCompat.getInsetsController(window, window.getDecorView());
    }
}
