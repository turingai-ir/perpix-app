// Hash every byte while keeping each read and digest bounded.
const CHUNK_BYTES = 4 * 1024 * 1024;

export async function fingerprintVideo(file: Blob): Promise<string> {
  const digests = new Uint8Array(Math.ceil(file.size / CHUNK_BYTES) * 32);
  for (let offset = 0; offset < file.size; offset += CHUNK_BYTES) {
    const bytes = await file.slice(offset, offset + CHUNK_BYTES).arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    digests.set(new Uint8Array(digest), (offset / CHUNK_BYTES) * 32);
  }
  const digest = await crypto.subtle.digest("SHA-256", digests);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
