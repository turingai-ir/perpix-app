import { useEffect, useState } from "react";

import { useAppTranslate } from "@/shared/hooks";
import type { Take } from "./take-model";
import type { FinishedVideo } from "./use-finished";

interface RecordedVideoProps {
  video: FinishedVideo;
  take: Take;
}

const facts = (value: FinishedVideo["source"]) =>
  value
    ? `${value.storedWidth}x${value.storedHeight} r${value.rotation}${value.mirrored ? " mirrored" : ""}`
    : "";

/** The video as it came out. Its `data-*` say how it was made, to be read over DevTools on a phone. */
export function RecordedVideo({ video, take }: RecordedVideoProps) {
  const { t } = useAppTranslate();
  const [source, setSource] = useState<string>();

  useEffect(() => {
    const url = URL.createObjectURL(video.file);
    setSource(url);
    return () => URL.revokeObjectURL(url);
  }, [video.file]);

  return (
    <video
      src={source}
      preload="auto"
      // Android's WebView shows no picture before the video starts, unless it was moved to a moment.
      onLoadedMetadata={(event) => {
        event.currentTarget.currentTime = 0.001;
      }}
      controls
      playsInline
      aria-label={t("features.studio.recorder.recorded")}
      data-stored-width={video.facts?.storedWidth}
      data-stored-height={video.facts?.storedHeight}
      data-rotation={video.facts?.rotation}
      data-mirrored={video.facts?.mirrored}
      data-mime-type={video.file.type}
      data-mirror-method={video.method}
      data-parts={take.parts.length}
      data-source={facts(video.source)}
      data-capture={`${take.width}x${take.height} ${take.screen} ${take.facing}`}
      className="min-h-0 w-full flex-1 rounded-card bg-night object-contain"
    />
  );
}
