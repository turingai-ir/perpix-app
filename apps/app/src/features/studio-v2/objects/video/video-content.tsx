import { Image, Rect } from "react-konva";

import { displayCanvas } from "./video-display";
import type { VideoObject } from "./video-model";

/** Stands where the picture will be until the first frame is decoded, or while the file is missing. */
const PLACEHOLDER = "#1f1f23";

/** A video on the canvas: the frame its playback put on its display canvas. */
export function VideoContent({ object }: { object: VideoObject }) {
  return (
    <>
      <Rect width={object.width} height={object.height} fill={PLACEHOLDER} />
      <Image
        image={displayCanvas(object.id)}
        width={object.width}
        height={object.height}
      />
    </>
  );
}
