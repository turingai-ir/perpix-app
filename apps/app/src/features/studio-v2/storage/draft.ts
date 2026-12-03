import {
  DOCUMENT_SCHEMA_VERSION,
  parseDocument,
  type DesignDocument,
} from "../model/document";
import { localStore } from "./local-store";

export interface Draft {
  /** The server revision the draft was made on. */
  revision: number;
  document: DesignDocument;
  savedAt: number;
}

const CURRENT = "current";

/** Never throws: a draft that cannot be kept only means a reload would not have it. */
export async function saveDraft(designId: string, draft: Draft) {
  try {
    await localStore.put(designId, "draft", CURRENT, draft);
  } catch {
    // Kept on the server or not at all.
  }
}

export async function clearDraft(designId: string) {
  try {
    await localStore.remove(designId, "draft", CURRENT);
  } catch {
    // The janitor takes it with the design.
  }
}

async function loadDraft(designId: string) {
  try {
    return await localStore.get<Draft>(designId, "draft", CURRENT);
  } catch {
    return undefined;
  }
}

/**
 * The unsaved document to continue from, if there is one for this revision of the design. A draft made on an
 * older revision lost to a save made elsewhere: it is kept apart, never applied over that save.
 */
export async function restoreDraft(design: {
  uuid: string;
  revision: number;
}): Promise<DesignDocument | null> {
  const draft = await loadDraft(design.uuid);
  if (!draft) return null;
  if (draft.revision < design.revision) {
    await localStore
      .put(design.uuid, "draft", `conflict-${draft.savedAt}`, draft)
      .then(() => localStore.remove(design.uuid, "draft", CURRENT))
      .catch(() => undefined);
    return null;
  }
  if (draft.revision > design.revision) return null;
  try {
    return parseDocument(draft.document, DOCUMENT_SCHEMA_VERSION);
  } catch {
    return null;
  }
}
