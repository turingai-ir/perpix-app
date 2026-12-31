import type { RefObject } from "react";

import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import type { Facing } from "./camera";
import { FrameGuides } from "./frame-guides";
import type { PictureSize } from "./use-picture-size";

interface CameraPreviewProps {
  video: RefObject<HTMLVideoElement | null>;
  facing: Facing;
  picture: PictureSize | null;
  guides: boolean;
  /** A bright frame around the picture, to light the face. */
  light: boolean;
}

/** What the camera sees, behind everything: the front camera as in a mirror. */
export function CameraPreview({
  video,
  facing,
  picture,
  guides,
  light,
}: CameraPreviewProps) {
  const { t } = useAppTranslate();
  return (
    <>
      <video
        ref={video}
        autoPlay
        muted
        playsInline
        aria-label={t("features.studio.recorder.preview")}
        // Read over DevTools when a phone shows something odd.
        data-facing={facing}
        data-picture={picture ? `${picture.width}x${picture.height}` : ""}
        data-screen={globalThis.screen?.orientation?.type}
        className={cn(
          "absolute inset-0 -z-1 size-full object-contain",
          facing === "user" && "-scale-x-100",
        )}
      />
      {guides && picture ? <FrameGuides {...picture} /> : null}
      {light ? (
        <div
          data-testid="screen-light"
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-1 border-[1.5rem] border-night-foreground"
        />
      ) : null}
    </>
  );
}
