package ir.perpixai.app;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertThrows;
import static org.junit.Assert.assertTrue;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import org.junit.Before;
import org.junit.Rule;
import org.junit.Test;
import org.junit.rules.TemporaryFolder;

public class MediaLibraryTest {

    private static final String A = "aaaaaaaa-4f50-4162-8394-a5b6c7d8e9f0";
    private static final String B = "bbbbbbbb-4f50-4162-8394-a5b6c7d8e9f0";

    @Rule
    public TemporaryFolder files = new TemporaryFolder();

    private MediaLibrary library;

    @Before
    public void setUp() {
        library = new MediaLibrary(new File(files.getRoot(), "media"));
    }

    private void keep(String path) throws IOException {
        File part = library.part(path);
        Files.write(part.toPath(), new byte[] { 1, 2, 3, 4, 5 });
        assertTrue(part.renameTo(library.file(path)));
    }

    @Test
    public void readsOnlyTheAskedBytes() throws IOException {
        keep(A + "/one");
        try (InputStream input = library.open(A + "/one", 1, 4)) {
            assertArrayEquals(new byte[] { 2, 3, 4 }, input.readAllBytes());
        }
        assertThrows(IOException.class, () -> library.open(A + "/one", 0, 6));
        assertThrows(IOException.class, () -> library.open(A + "/one", 3, 2));
    }

    @Test
    public void aPathNeverLeadsOutOfTheFolder() {
        String[] bad = { null, "", A, "/one", A + "/", A + "/..", "../one", A + "/a/b", A + "/one.part", "-/one" };
        for (String path : bad) assertThrows(String.valueOf(path), IOException.class, () -> library.file(path));
        assertThrows(IOException.class, () -> library.remove("..", null));
    }

    @Test
    public void listsWholeFilesOnly() throws IOException {
        assertTrue(library.list(null).isEmpty());
        assertTrue(library.list(A).isEmpty());
        keep(A + "/one");
        keep(B + "/two");
        assertTrue(library.part(A + "/half").createNewFile());
        assertEquals(1, library.list(A).size());
        assertEquals(2, library.list(null).size());
    }

    @Test
    public void removesAFileADesignOrEverything() throws IOException {
        keep(A + "/one");
        keep(A + "/two");
        keep(B + "/three");
        library.remove(A, "one");
        assertEquals(1, library.list(A).size());
        library.remove(A, null);
        assertEquals(1, library.list(null).size());
        library.remove(null, null);
        assertTrue(library.list(null).isEmpty());
        // Nothing there any more: still not an error.
        library.remove(A, "one");
        library.remove(null, null);
    }

    @Test
    public void removesHalfWrittenFiles() throws IOException {
        keep(A + "/one");
        File part = library.part(A + "/half");
        assertTrue(part.createNewFile());
        library.removeParts();
        assertFalse(part.exists());
        assertEquals(1, library.list(A).size());
    }
}
