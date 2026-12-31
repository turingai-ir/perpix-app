import { useCallback, useState } from "react";

export type PromptDraftMode = "IMAGE" | "VIDEO";

interface PromptDraftRecord {
  prompt: string;
  updatedAt: number;
}

const DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const getDraftKey = (mode: PromptDraftMode): string =>
  `perpix:generation-draft:${mode.toLowerCase()}`;

const getStorage = (): Storage | null => {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage ?? null;
  } catch {
    return null;
  }
};

const isDraftRecord = (value: unknown): value is PromptDraftRecord => {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.prompt === "string" &&
    typeof candidate.updatedAt === "number" &&
    Number.isFinite(candidate.updatedAt)
  );
};

export const clearPromptDraft = (mode: PromptDraftMode): void => {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(getDraftKey(mode));
  } catch {
    // Ignore storage removal errors in restricted environments.
  }
};

export const readPromptDraft = (mode: PromptDraftMode): string => {
  const storage = getStorage();
  if (!storage) return "";
  try {
    const raw = storage.getItem(getDraftKey(mode));
    if (!raw) return "";
    const parsed: unknown = JSON.parse(raw);
    if (!isDraftRecord(parsed)) {
      clearPromptDraft(mode);
      return "";
    }
    const isExpired = Date.now() - parsed.updatedAt > DRAFT_TTL_MS;
    if (isExpired || parsed.prompt.trim().length === 0) {
      clearPromptDraft(mode);
      return "";
    }
    return parsed.prompt;
  } catch {
    clearPromptDraft(mode);
    return "";
  }
};

export const writePromptDraft = (
  mode: PromptDraftMode,
  value: string,
): void => {
  if (value.trim().length === 0) {
    clearPromptDraft(mode);
    return;
  }
  const storage = getStorage();
  if (!storage) return;
  try {
    const record: PromptDraftRecord = {
      prompt: value,
      updatedAt: Date.now(),
    };
    storage.setItem(getDraftKey(mode), JSON.stringify(record));
  } catch {
    // Ignore quota and private-mode storage errors.
  }
};

export const usePromptDraft = (mode: PromptDraftMode) => {
  const [state, setState] = useState<{ mode: PromptDraftMode; draft: string }>(
    () => ({ mode, draft: readPromptDraft(mode) }),
  );

  if (state.mode !== mode) {
    setState({ mode, draft: readPromptDraft(mode) });
  }

  const saveDraft = useCallback(
    (value: string) => {
      writePromptDraft(mode, value);
      setState({ mode, draft: value.trim().length === 0 ? "" : value });
    },
    [mode],
  );

  const clearDraft = useCallback(() => {
    clearPromptDraft(mode);
    setState({ mode, draft: "" });
  }, [mode]);

  return { draft: state.draft, saveDraft, clearDraft };
};
