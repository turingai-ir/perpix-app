import { registerPlugin } from "@capacitor/core";

import { writeWork } from "./native-media";

interface VideoConverterPlugin {
  convert(options: {
    input: string;
    output: string;
    soundOnly?: boolean;
  }): Promise<{ size: number }>;
  discard(options: { job: string }): Promise<void>;
}

const converter = registerPlugin<VideoConverterPlugin>("VideoConverter");

/**
 * Makes an MP4 (H.264 and AAC) of a video, or an audio-only MP4 of its sound, with the phone's own codecs. `media` is
 * the file, or its `<design id>/<media id>` in the media library.
 */
export async function convertMedia(
  media: Blob | string,
  { soundOnly = false } = {},
): Promise<Blob> {
  const job = crypto.randomUUID();
  try {
    let input = media;
    if (typeof input !== "string") {
      await writeWork(`${job}/in`, input);
      input = `work/${job}/in`;
    }
    const output = `${job}/out`;
    const { size } = await converter.convert({ input, output, soundOnly });
    const response = await fetch(
      `/_perpix_media_/work/${output}?start=0&end=${size}`,
    );
    if (!response.ok) throw new Error(`Converted video: ${response.status}`);
    const bytes = await response.blob();
    return bytes.slice(0, size, soundOnly ? "audio/mp4" : "video/mp4");
  } finally {
    await converter.discard({ job }).catch(() => undefined);
  }
}
