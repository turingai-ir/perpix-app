/** What the dev-only export spike measures in a worker. Nothing here is used by the real export. */
export interface EncodeJob {
  width: number;
  height: number;
  fps: number;
  frames: number;
  /** WebCodecs codec string. */
  codec: string;
  bitrate: number;
  hardware: HardwareAcceleration;
  /** Return the encoded packets too, to mux them on the page. */
  keepPackets: boolean;
}

export interface RawPacket {
  data: ArrayBuffer;
  type: "key" | "delta";
  /** In microseconds, like WebCodecs. */
  timestamp: number;
  duration: number;
}

export interface DecoderInfo {
  codec: string;
  codedWidth?: number;
  codedHeight?: number;
  description: ArrayBuffer | null;
}

export interface EncodeOutcome {
  ok: boolean;
  /** Where it failed, when it did. */
  stage?: "configure" | "encode";
  error?: string;
  frames: number;
  /** Frames painted and encoded each second. */
  fps: number;
  decoder: DecoderInfo | null;
  packets: RawPacket[];
  /** `performance.memory.usedJSHeapSize` in the worker, when the browser has it. */
  memory: number | null;
}

export interface SpikeApi {
  encode: (
    job: EncodeJob,
    onFrame?: (frames: number) => void,
  ) => Promise<EncodeOutcome>;
  /** Writes `megabytes` to an OPFS file with a sync access handle, then removes it. */
  opfsWrite: (megabytes: number) => Promise<{ megabytesPerSecond: number }>;
  /** Encodes `job` and muxes it into the OPFS file `name` through a sync access handle, with `fastStart: false`. */
  opfsMux: (job: EncodeJob, name: string) => Promise<{ bytes: number }>;
}

/** The part of OPFS's worker-only sync access handle the spike uses; the DOM lib of this project does not have it. */
export interface SyncHandle {
  write: (data: AllowSharedBufferSource, options?: { at?: number }) => number;
  truncate: (size: number) => void;
  getSize: () => number;
  flush: () => void;
  close: () => void;
}

/** A file handle as a worker sees it, where it can be opened for sync access. */
export const syncHandleOf = (file: FileSystemFileHandle): Promise<SyncHandle> =>
  (
    file as FileSystemFileHandle & {
      createSyncAccessHandle: () => Promise<SyncHandle>;
    }
  ).createSyncAccessHandle();
