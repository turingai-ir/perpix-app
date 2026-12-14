/** What the editor needs of the decoder of one video, whether it runs on the main thread or in a Worker. */
export interface PreviewSession {
  seek: (time: number) => Promise<void>;
  play: (time: number, rate?: number) => Promise<void>;
  release: () => void;
  dispose: () => void;
}
