import { createRoot } from "react-dom/client";
import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/shared/lib/react-query";
import {
  useFileManager,
  useFilesPreviews,
  useFilePreview,
  useDeleteUserFile,
  useInfiniteUserFiles,
} from "@/features/file-manager";

function Harness() {
  const [result, setResult] = useState("");
  const [count, setCount] = useState(20);
  const { requestUpload } = useFileManager("integration", {
    allowedFileTypes: ["audio/*"],
  });
  const { getFilesPreviewsState } = useFilesPreviews(
    Array.from({ length: count }, (_, i) => `file-${i}`),
  );
  const single = useFilePreview("file-0").getFilePreviewState;
  const { deleteFileState } = useDeleteUserFile();
  const files = useInfiniteUserFiles({
    contentTypes: ["audio/mpeg"],
  }).getUserFilesState;
  return (
    <>
      <label>
        Upload
        <input
          type="file"
          onChange={async (event) => {
            const file = event.currentTarget.files?.[0];
            if (!file) return;
            try {
              setResult(await requestUpload(file));
            } catch (error) {
              setResult(error instanceof Error ? error.message : "error");
            }
          }}
        />
      </label>
      <output aria-label="Result">{result}</output>
      <output aria-label="Single URL">{single.data?.preview_url}</output>
      <output aria-label="Single preview error">
        {String(single.isError)}
      </output>
      <output aria-label="Files">
        {files.data?.pages
          .flatMap((page) => page.files)
          .map((file) => file.uuid)
          .join(",")}
      </output>
      <output aria-label="Action error">
        {deleteFileState.error?.message}
      </output>
      <button
        type="button"
        onClick={() => {
          void deleteFileState.mutateAsync("file-0").catch(() => {});
        }}
      >
        Delete
      </button>
      <output aria-label="Previews">
        {Object.keys(getFilesPreviewsState.data ?? {}).length}
      </output>
      <button type="button" onClick={() => setCount(40)}>
        More
      </button>
      <button type="button" onClick={() => setCount(1000)}>
        Many
      </button>
    </>
  );
}
export function mount() {
  queryClient.clear();
  const host = document.createElement("div");
  document.body.replaceChildren(host);
  createRoot(host).render(
    <QueryClientProvider client={queryClient}>
      <Harness />
    </QueryClientProvider>,
  );
}
