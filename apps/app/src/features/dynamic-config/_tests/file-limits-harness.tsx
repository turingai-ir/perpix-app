import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";

import { queryClient } from "@/shared/lib/react-query";
import { Toaster } from "@perpix/ui/components/toast";

import { DynamicConfigFileField } from "../components/file-upload/file-field";
import { useDynamicConfigForm } from "../hooks/use-dynamic-config-form";
import type { JsonConfigSchema } from "../model/form-types";

const schema: JsonConfigSchema = {
  type: "object",
  properties: {
    reference_videos: {
      type: "array",
      maxItems: 5,
      items: { type: "string" },
      "x-file": { type: "list", accept: ["video/mp4"] },
      file_constraints: {
        content_types: ["video/mp4"],
        max_bytes: 1_048_576,
        max_total_duration_seconds: 15,
        metadata_bounds: { duration_seconds: { minimum: 1, maximum: 15 } },
      },
    },
  },
};

function Field() {
  const dynamicForm = useDynamicConfigForm({ configSchema: schema });
  const selected: unknown = dynamicForm.watch("reference_videos");
  return (
    <>
      <DynamicConfigFileField
        dynamicForm={dynamicForm}
        fieldName="reference_videos"
        label="Videos"
        property={schema.properties.reference_videos}
      />
      <output aria-label="Selection">
        {Array.isArray(selected) ? selected.join(",") : ""}
      </output>
    </>
  );
}

export function mountField() {
  queryClient.clear();
  const host = document.createElement("div");
  document.body.replaceChildren(host);
  createRoot(host).render(
    <QueryClientProvider client={queryClient}>
      <Toaster />
      <Field />
    </QueryClientProvider>,
  );
}
