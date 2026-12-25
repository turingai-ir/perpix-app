package ir.perpixai.app;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.IOException;

/** Tells the page what is in the media library and removes what it no longer needs. */
@CapacitorPlugin(name = "MediaLibrary")
public class MediaLibraryPlugin extends Plugin {

    private MediaLibrary library;

    @Override
    public void load() {
        library = MediaLibrary.of(getContext());
    }

    @PluginMethod
    public void list(PluginCall call) {
        try {
            JSArray files = new JSArray();
            for (File file : library.list(call.getString("designId"))) {
                files.put(
                    new JSObject()
                        .put("designId", file.getParentFile().getName())
                        .put("mediaId", file.getName())
                        .put("size", file.length())
                        .put("modifiedAt", file.lastModified())
                );
            }
            call.resolve(new JSObject().put("files", files));
        } catch (IOException error) {
            call.reject(error.getMessage(), error);
        }
    }

    /** Removes one file, or all of a design's; `removeAll` is apart, so a missing id never means everything. */
    @PluginMethod
    public void remove(PluginCall call) {
        String designId = call.getString("designId");
        if (designId == null) {
            call.reject("designId is required");
            return;
        }
        remove(call, designId, call.getString("mediaId"));
    }

    @PluginMethod
    public void removeAll(PluginCall call) {
        remove(call, null, null);
    }

    private void remove(PluginCall call, String designId, String mediaId) {
        try {
            library.remove(designId, mediaId);
            call.resolve();
        } catch (IOException error) {
            call.reject(error.getMessage(), error);
        }
    }
}
