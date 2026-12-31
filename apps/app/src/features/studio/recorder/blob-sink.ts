import type { StreamTargetChunk } from "mediabunny";

/**
 * Puts what is written into blobs, so a long recording is never whole in memory. Only the beginning of the file is
 * written to again (its length), so that part alone is held until the end.
 */
export class BlobSink {
  private head: Uint8Array<ArrayBuffer> | null = null;
  private readonly rest: Blob[] = [];
  private size = 0;

  readonly writable = new WritableStream<StreamTargetChunk>({
    write: ({ data, position }) => this.put(data, position),
  });

  put(data: Uint8Array<ArrayBuffer>, position: number): void {
    if (position === this.size) {
      if (this.head) this.rest.push(new Blob([data]));
      else this.head = data.slice();
      this.size += data.byteLength;
      return;
    }
    if (!this.head || position + data.byteLength > this.head.byteLength) {
      throw new Error("The recording was written out of order");
    }
    this.head.set(data, position);
  }

  toBlob(type: string): Blob {
    return new Blob(this.head ? [this.head, ...this.rest] : [], { type });
  }
}
