/** What the media store worker offers. */
export interface MediaStoreApi {
  /** Copies `file` to `designs/<designId>/media/<name>` in OPFS. A copy that fails part way is removed. */
  save: (designId: string, name: string, file: Blob) => Promise<void>;
}
