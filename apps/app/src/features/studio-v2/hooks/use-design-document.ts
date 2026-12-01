import { useState } from "react";

import type { Design } from "../model/design";
import {
  addObject,
  parseDocument,
  removeObject,
  replaceObject,
  setDuration,
  type DesignDocument,
} from "../model/document";
import type { DesignObject } from "../objects/registry";
import { useDesignAutosave } from "./use-design-autosave";

/**
 * The document of a design while it is edited: its objects, the ways to change them, and the state of saving.
 * Every change goes to the autosave as well, which sends it to the server once the user pauses.
 */
export function useDesignDocument(design: Design) {
  const [document, setDocument] = useState(() =>
    parseDocument(design.document),
  );
  const { change, status, retry } = useDesignAutosave({
    uuid: design.uuid,
    revision: design.revision,
  });

  const apply = (edit: (current: DesignDocument) => DesignDocument) => {
    const next = edit(document);
    setDocument(next);
    change(next);
  };

  return {
    document,
    status,
    retry,
    add: (object: DesignObject) => apply((d) => addObject(d, object)),
    replace: (object: DesignObject) => apply((d) => replaceObject(d, object)),
    remove: (id: string) => apply((d) => removeObject(d, id)),
    changeDuration: (duration: number) =>
      apply((d) => setDuration(d, duration)),
  };
}
