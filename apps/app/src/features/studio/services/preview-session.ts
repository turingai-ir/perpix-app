/** What the editor needs of the decoder of one video, whether it runs on the main thread or in a Worker. */
export interface PreviewSession {
  seek: (time: number) => Promise<void>;
  /** `from`: where the part being played starts in the video, when something is left out before it. */
  play: (time: number, rate?: number, from?: number) => Promise<void>;
  release: () => void;
  dispose: () => void;
}
