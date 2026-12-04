import { createRoot } from "react-dom/client";
import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/shared/lib/react-query";
import { MediaUploadStrip } from "@/features/media-uploader";
function Picker() {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <QueryClientProvider client={queryClient}>
      <MediaUploadStrip
        accept="image/*"
        maxItems={2}
        label="Choose file"
        uploadedItems={selected.map((id) => ({ id }))}
        localItems={[]}
        onUploadedFileSelect={(id) =>
          setSelected((current) => [...current, id])
        }
      />
      <output aria-label="Selection">{selected.join(",")}</output>
    </QueryClientProvider>
  );
}
export function mountPicker() {
  queryClient.clear();
  const host = document.createElement("div");
  document.body.replaceChildren(host);
  createRoot(host).render(<Picker />);
}
