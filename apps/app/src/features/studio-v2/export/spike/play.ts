const PLAY_TIMEOUT = 8000;

export interface PlayCheck {
  /** The browser loaded it and could seek to its end. */
  played: boolean;
  duration: number;
  error?: string;
  /** An object URL of the video, for a person to look at. Revoke it when done. */
  url: string;
}

/** Whether `blob` loads in a `<video>` and seeks to its last moment. Whether it looks right a person must say. */
export function checkPlayback(blob: Blob): Promise<PlayCheck> {
  const url = URL.createObjectURL(blob);
  const video = document.createElement("video");
  video.muted = true;
  video.preload = "auto";
  return new Promise<PlayCheck>((resolve) => {
    const done = (played: boolean, error?: string) => {
      window.clearTimeout(timer);
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      video.removeAttribute("src");
      video.load();
      resolve({ played, duration, error, url });
    };
    const timer = window.setTimeout(() => done(false, "timeout"), PLAY_TIMEOUT);
    video.onerror = () => done(false, video.error?.message ?? "error");
    video.onloadeddata = () => {
      video.onseeked = () => done(true);
      video.currentTime = Math.max(0, video.duration - 0.05);
    };
    video.src = url;
  });
}
