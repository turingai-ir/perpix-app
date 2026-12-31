package ir.perpixai.app;

import android.app.DownloadManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.webkit.URLUtil;
import androidx.annotation.RequiresApi;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** Puts files on the phone, where the gallery and other apps find them. */
@CapacitorPlugin(name = "DeviceFiles")
public class DeviceFilesPlugin extends Plugin {

    private static final String ALBUM = "/PerPix";

    /**
     * Gives a file of the work folder its own name in the outbox, from where it is saved or shared. Only the last one
     * is kept there.
     */
    @PluginMethod
    public void stage(PluginCall call) {
        String path = call.getString("path");
        String name = call.getString("name");
        if (path == null || name == null || !new File(name).getName().equals(name) || name.startsWith(".")) {
            call.reject("path and a plain name are required");
            return;
        }
        try {
            File file = MediaLibrary.workOf(getContext()).file(path);
            File outbox = new File(getContext().getCacheDir(), "outbox");
            File[] before = outbox.listFiles();
            if (before != null) for (File old : before) old.delete();
            if (!outbox.isDirectory() && !outbox.mkdirs()) throw new IOException("No outbox");
            File staged = new File(outbox, name);
            if (!file.renameTo(staged)) throw new IOException("Could not name the file");
            call.resolve(new JSObject().put("uri", Uri.fromFile(staged).toString()));
        } catch (IOException error) {
            call.reject("Could not stage the file", error);
        }
    }

    /** Copies a file of the app's cache to the phone: a video to the gallery, anything else to Downloads. */
    @PluginMethod
    public void save(PluginCall call) {
        String uri = call.getString("uri");
        String name = call.getString("name");
        String mimeType = call.getString("mimeType");
        if (uri == null || name == null || mimeType == null) {
            call.reject("uri, name and mimeType are required");
            return;
        }
        // Older versions need a storage permission for this; the web side offers the share sheet instead.
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            call.unavailable("Saving needs Android 10");
            return;
        }
        try {
            copyToMediaStore(cachedFile(uri), name, mimeType);
            call.resolve();
        } catch (Exception error) {
            call.reject("Could not save the file", error);
        }
    }

    /** Hands an https address to Android's download manager, which shows the progress in a notification. */
    @PluginMethod
    public void download(PluginCall call) {
        String url = call.getString("url");
        if (url == null || !URLUtil.isHttpsUrl(url)) {
            call.reject("An https url is required");
            return;
        }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            call.unavailable("Downloading needs Android 10");
            return;
        }
        try {
            Uri source = Uri.parse(url);
            // Storage links carry the file's real name in their signed query.
            String name = URLUtil.guessFileName(url, source.getQueryParameter("response-content-disposition"), null);
            DownloadManager.Request request = new DownloadManager.Request(source)
                .setTitle(name)
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                .setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, "PerPix/" + name);
            DownloadManager manager = (DownloadManager) getContext().getSystemService(Context.DOWNLOAD_SERVICE);
            manager.enqueue(request);
            call.resolve();
        } catch (RuntimeException error) {
            call.reject("Could not start the download", error);
        }
    }

    /** Only the app's own cache may be copied out, never its private data. */
    private File cachedFile(String uri) throws IOException {
        String path = Uri.parse(uri).getPath();
        if (path == null) throw new IOException("Not a file address");
        File file = new File(path).getCanonicalFile();
        String cache = getContext().getCacheDir().getCanonicalPath() + File.separator;
        if (!file.getPath().startsWith(cache)) throw new IOException("Not a cached file");
        return file;
    }

    @RequiresApi(Build.VERSION_CODES.Q)
    private void copyToMediaStore(File file, String name, String mimeType) throws IOException {
        boolean isVideo = mimeType.startsWith("video/");
        Uri collection = isVideo
            ? MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
            : MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
        String folder = isVideo ? Environment.DIRECTORY_MOVIES : Environment.DIRECTORY_DOWNLOADS;

        ContentValues values = new ContentValues();
        values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
        values.put(MediaStore.MediaColumns.MIME_TYPE, mimeType);
        values.put(MediaStore.MediaColumns.RELATIVE_PATH, folder + ALBUM);
        values.put(MediaStore.MediaColumns.IS_PENDING, 1);

        ContentResolver resolver = getContext().getContentResolver();
        Uri target = resolver.insert(collection, values);
        if (target == null) throw new IOException("The media store refused the file");
        try {
            try (InputStream input = new FileInputStream(file); OutputStream output = resolver.openOutputStream(target)) {
                if (output == null) throw new IOException("The media store gave no file to write to");
                byte[] buffer = new byte[64 * 1024];
                int read;
                while ((read = input.read(buffer)) != -1) output.write(buffer, 0, read);
            }
            // Other apps see the file only once it is whole.
            ContentValues done = new ContentValues();
            done.put(MediaStore.MediaColumns.IS_PENDING, 0);
            resolver.update(target, done, null, null);
        } catch (IOException | RuntimeException error) {
            resolver.delete(target, null, null);
            throw error;
        }
    }
}
