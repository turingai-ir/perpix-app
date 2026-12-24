import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { FetchHttpError } from "@/shared/utils/custom-fetch/fetch-errors";
import { HttpStatus } from "@/shared/utils";
import {
  DOCUMENT_SCHEMA_VERSION,
  type DesignDocument,
} from "../model/document";
import { saveDesign } from "../services/designs";
import { clearDraft, saveDraft } from "../storage/draft";
import { localStore } from "../storage/local-store";
import { designKey, designsKey } from "./use-designs";

/** How long the user has to stop changing the design before it is sent. */
const AUTOSAVE_DELAY_MS = 800;

export type SaveStatus = "saved" | "saving" | "error" | "conflict";

interface Options {
  uuid: string;
  /** The revision the design was loaded at. */
  revision: number;
  delay?: number;
}

const isConflict = (error: unknown) =>
  error instanceof FetchHttpError &&
  error.response.status === HttpStatus.CONFLICT;

/**
 * Sends the document to the server a moment after the last change. Saves never overlap: each one carries the
 * revision the previous one returned, and changes made while one is in flight go out in the next. A change that
 * is still waiting goes out when the page is left or hidden.
 */
export function useDesignAutosave({
  uuid,
  revision,
  delay = AUTOSAVE_DELAY_MS,
}: Options) {
  const client = useQueryClient();
  const [status, setStatus] = useState<SaveStatus>("saved");
  const revisionRef = useRef(revision);
  const pending = useRef<DesignDocument | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const running = useRef(false);
  const stopped = useRef(false);

  const run = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    try {
      while (pending.current && !stopped.current) {
        const document = pending.current;
        pending.current = null;
        setStatus("saving");
        try {
          const saved = await saveDesign(uuid, {
            document,
            schema_version: DOCUMENT_SCHEMA_VERSION,
            revision: revisionRef.current,
          });
          revisionRef.current = saved.revision;
          client.setQueryData(designKey(uuid), saved);
          // Each save gives the design a later end; the copy on this device must live as long.
          if (saved.expire_at) {
            localStore
              .setExpiry(uuid, Date.parse(saved.expire_at))
              .catch(() => undefined);
          }
          void client.invalidateQueries({ queryKey: designsKey });
          if (!pending.current) {
            setStatus("saved");
            void clearDraft(uuid);
          }
        } catch (error) {
          // Keep the unsent change unless a newer one replaced it, so a retry has something to send.
          pending.current ??= document;
          if (isConflict(error)) {
            // Saving on would only be refused again; the design has to be loaded afresh.
            stopped.current = true;
            setStatus("conflict");
          } else {
            setStatus("error");
          }
          return;
        }
      }
    } finally {
      running.current = false;
    }
  }, [client, uuid]);

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    return run();
  }, [run]);

  const change = useCallback(
    (document: DesignDocument) => {
      if (stopped.current) return;
      pending.current = document;
      // Kept on the device until the server has it, so a failed save is not lost with a reload.
      void saveDraft(uuid, {
        revision: revisionRef.current,
        document,
        savedAt: Date.now(),
      });
      setStatus("saving");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void run(), delay);
    },
    [delay, run, uuid],
  );

  // Leaving the page, or the tab going to the background, must not lose the last change.
  useEffect(() => {
    const onHidden = () => {
      if (document.visibilityState === "hidden") void flush();
    };
    document.addEventListener("visibilitychange", onHidden);
    window.addEventListener("pagehide", onHidden);
    return () => {
      document.removeEventListener("visibilitychange", onHidden);
      window.removeEventListener("pagehide", onHidden);
      void flush();
    };
  }, [flush]);

  const retry = useCallback(() => void flush(), [flush]);

  return { status, change, retry };
}
