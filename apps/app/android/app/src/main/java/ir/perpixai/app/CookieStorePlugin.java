package ir.perpixai.app;

import android.webkit.CookieManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Writes the WebView's cookies to disk at once; on its own it waits up to half a minute. */
@CapacitorPlugin(name = "CookieStore")
public class CookieStorePlugin extends Plugin {

    @PluginMethod
    public void flush(PluginCall call) {
        CookieManager.getInstance().flush();
        call.resolve();
    }
}
