package ir.perpixai.app;

import android.content.Context;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/**
 * The user's media, in the app's own files: Android removes these only with the app or its data, while it may clear
 * the cache folder, and the WebView may drop everything a page stored, when the phone runs out of room.
 * Each design has a folder of its own, so its videos go with it without asking the page what they were.
 */
final class MediaLibrary {

    private static final Pattern DESIGN = Pattern.compile("[0-9a-f-]{36}");
    private static final Pattern ID = Pattern.compile("[A-Za-z0-9_-]{1,80}");
    private static final String PART = ".part";

    private final File folder;

    MediaLibrary(File folder) {
        this.folder = folder;
    }

    /** The user's media, by design. */
    static MediaLibrary of(Context context) {
        return new MediaLibrary(new File(context.getFilesDir(), "media"));
    }

    /**
     * Files on their way through the app (a video being converted, an export being saved), by job. In the cache, as
     * nothing is lost with them.
     */
    static MediaLibrary workOf(Context context) {
        return new MediaLibrary(new File(context.getCacheDir(), "work"));
    }

    /**
     * The file of `path` (`<design id>/<media id>`), which may not exist yet. Both are plain names, so a path can
     * never lead out of the folder.
     */
    File file(String path) throws IOException {
        String[] names = String.valueOf(path).split("/", -1);
        if (names.length != 2 || !ID.matcher(names[1]).matches()) throw new FileNotFoundException("Not a media path");
        return new File(design(names[0]), names[1]);
    }

    private File design(String id) throws IOException {
        if (!DESIGN.matcher(id).matches()) throw new FileNotFoundException("Not a design id");
        return new File(folder, id);
    }

    /** Where the file of `path` is written until it is whole. */
    File part(String path) throws IOException {
        File file = file(path);
        File parent = file.getParentFile();
        if (!parent.isDirectory() && !parent.mkdirs()) throw new IOException("No media folder");
        return new File(parent, file.getName() + PART);
    }

    /** Whether `size` bytes fit, with a tenth left over for the rest of what the design keeps. */
    boolean hasRoomFor(long size) {
        return folder.getParentFile().getUsableSpace() >= size + size / 10;
    }

    /** The whole files of one design, or of all of them when `designId` is null. */
    List<File> list(String designId) throws IOException {
        List<File> files = new ArrayList<>();
        File[] designs = designId == null ? folder.listFiles() : new File[] { design(designId) };
        if (designs == null) return files;
        for (File design : designs) {
            File[] kept = design.listFiles((parent, name) -> ID.matcher(name).matches());
            if (kept != null) files.addAll(List.of(kept));
        }
        return files;
    }

    /** Removes one file, or the design's folder when `mediaId` is null, or everything when both are. */
    void remove(String designId, String mediaId) throws IOException {
        if (mediaId != null) delete(file(designId + "/" + mediaId));
        else delete(designId == null ? folder : design(designId));
    }

    /** Files the app was closed in the middle of writing; nothing reads them. */
    void removeParts() {
        File[] designs = folder.listFiles();
        if (designs == null) return;
        for (File design : designs) {
            File[] parts = design.listFiles((parent, name) -> name.endsWith(PART));
            if (parts == null) continue;
            for (File part : parts) part.delete();
        }
    }

    private static void delete(File file) throws IOException {
        File[] children = file.listFiles();
        if (children != null) for (File child : children) delete(child);
        if (!file.delete() && file.exists()) throw new IOException("Could not remove a file");
    }

    /** The bytes from `start` up to `end`, not included. */
    InputStream open(String path, long start, long end) throws IOException {
        File file = file(path);
        if (start < 0 || end < start || end > file.length()) throw new IOException("Not a range of the file");
        FileInputStream input = new FileInputStream(file);
        try {
            input.getChannel().position(start);
        } catch (IOException error) {
            input.close();
            throw error;
        }
        return new Piece(input, end - start);
    }

    /** Ends after `left` bytes, however long the file is. */
    private static final class Piece extends InputStream {

        private final InputStream input;
        private long left;

        Piece(InputStream input, long left) {
            this.input = input;
            this.left = left;
        }

        @Override
        public int read() throws IOException {
            if (left <= 0) return -1;
            int value = input.read();
            if (value >= 0) left--;
            return value;
        }

        @Override
        public int read(byte[] buffer, int offset, int length) throws IOException {
            if (length == 0) return 0;
            if (left <= 0) return -1;
            int read = input.read(buffer, offset, (int) Math.min(length, left));
            if (read > 0) left -= read;
            return read;
        }

        @Override
        public int available() {
            return (int) Math.min(left, Integer.MAX_VALUE);
        }

        @Override
        public void close() throws IOException {
            input.close();
        }
    }
}
