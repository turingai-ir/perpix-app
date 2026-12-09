import { useState } from "react";
import { SparklesIcon } from "@animateicons/react/lucide";
import { getModelLogo } from "@/features/generation/model/model-logo";

export function ImageModelLogo({
  name,
  displayName,
  iconUrl,
}: {
  name: string;
  displayName?: string | null;
  iconUrl?: string | null;
}) {
  const [failedSources, setFailedSources] = useState<string[]>([]);
  const logo = getModelLogo(name, displayName);
  const source = [logo?.src, iconUrl].find(
    (candidate): candidate is string =>
      !!candidate && !failedSources.includes(candidate),
  );
  const isLocalLogo = source === logo?.src;
  let imageClassName = "size-6 shrink-0 rounded object-contain";
  if (isLocalLogo && logo?.id === "runway") {
    imageClassName += " bg-night p-0.5";
  } else if (
    isLocalLogo &&
    ["xai", "alibaba", "bytedance", "kuaishou"].includes(logo?.id ?? "")
  ) {
    imageClassName += " bg-night-foreground p-0.5";
  }

  if (!source)
    return <SparklesIcon className="size-5 shrink-0" aria-hidden="true" />;

  return (
    <img
      src={source}
      alt=""
      className={imageClassName}
      onError={() =>
        setFailedSources((previous) =>
          previous.includes(source) ? previous : [...previous, source],
        )
      }
    />
  );
}
