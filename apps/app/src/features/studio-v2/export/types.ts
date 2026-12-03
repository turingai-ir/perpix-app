export type TierId =
  | "4k60"
  | "4k30"
  | "1440p60"
  | "1080p60"
  | "1080p30"
  | "720p30";

export interface Tier {
  id: TierId;
  /** The most pixels a frame may have: 3840×2160 for 4K. */
  pixels: number;
  fps: 30 | 60;
}

export type CodecFamily = "hevc" | "avc" | "av1" | "vp9";

export interface Codec {
  family: CodecFamily;
  /** WebCodecs string, e.g. avc1.64002A */
  string: string;
  container: "mp4" | "webm";
}
