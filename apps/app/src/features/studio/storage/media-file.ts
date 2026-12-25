/** A video in the app's own files on the phone: what it is and where the WebView serves it, not its bytes. */
export interface NativeFile {
  /** Absolute, as workers read it too. */
  url: string;
  size: number;
}

/** A video kept on the device: a `Blob` in a browser, a `NativeFile` in the Android app. Both can go to a worker. */
export type MediaFile = Blob | NativeFile;

async function request({ url }: NativeFile, start: number, end: number) {
  const response = await fetch(`${url}?start=${start}&end=${end}`);
  if (!response.ok) throw new Error(`Reading the video: ${response.status}`);
  return response;
}

/** The bytes from `start` up to `end`, not included. */
export async function readBytes(
  file: MediaFile,
  start: number,
  end: number,
): Promise<ArrayBuffer> {
  if (file instanceof Blob) return file.slice(start, end).arrayBuffer();
  return (await request(file, start, end)).arrayBuffer();
}

/** The same bytes as they come, so a long read never waits in memory. */
export async function streamBytes(
  file: NativeFile,
  start: number,
  end: number,
): Promise<ReadableStream<Uint8Array>> {
  const { body } = await request(file, start, end);
  if (!body) throw new Error("Reading the video: no body");
  return body;
}

/** The whole file as a `Blob`, only for what cannot read in pieces (ffmpeg, `decodeAudioData`). */
export async function toBlob(file: MediaFile): Promise<Blob> {
  if (file instanceof Blob) return file;
  return (await request(file, 0, file.size)).blob();
}
