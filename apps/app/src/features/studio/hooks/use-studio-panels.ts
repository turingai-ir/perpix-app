import { useCallback, useReducer, type Dispatch, type SetStateAction } from "react";

import type { CaptionPageTarget } from "../components/design-canvas";

export interface StudioPanelsState {
  stylingCaptionId: string | null;
  styleAfterCreated: boolean;
  editingCaptionId: string | null;
  editingCaptionPage: CaptionPageTarget | null;
  stylingTextId: string | null;
  coloringIconId: string | null;
  editingTextId: string | null;
  addOpen: boolean;
  editOpen: boolean;
  timingOpen: boolean;
  animationOpen: boolean;
  adding: string | null;
  /** Kept true after the first visit to brand kit so its exit transition can run. */
  brandUsed: boolean;
}

const INITIAL_STATE: StudioPanelsState = {
  stylingCaptionId: null,
  styleAfterCreated: false,
  editingCaptionId: null,
  editingCaptionPage: null,
  stylingTextId: null,
  coloringIconId: null,
  editingTextId: null,
  addOpen: false,
  editOpen: false,
  timingOpen: false,
  animationOpen: false,
  adding: null,
  brandUsed: false,
};

type Action =
  | { type: "styleCaption"; id: string | null; afterCreated?: boolean }
  | { type: "editCaption"; id: string | null }
  | { type: "editWordsFromStyle"; id: string }
  | { type: "styleText"; id: string | null }
  | { type: "colorIcon"; id: string | null }
  | {
      type: "setEditingTextId";
      value: SetStateAction<string | null>;
    }
  | {
      type: "setEditingCaptionPage";
      value: SetStateAction<CaptionPageTarget | null>;
    }
  | { type: "startCaptionPageEdit"; target: CaptionPageTarget }
  | { type: "setAddOpen"; open: boolean }
  | { type: "setEditOpen"; open: boolean }
  | { type: "setTimingOpen"; open: boolean }
  | { type: "setAnimationOpen"; open: boolean }
  | { type: "setAdding"; value: SetStateAction<string | null> }
  | { type: "clearInline" };

const resolve = <T>(current: T, next: SetStateAction<T>): T =>
  typeof next === "function" ? (next as (prev: T) => T)(current) : next;

function studioPanelsReducer(
  state: StudioPanelsState,
  action: Action,
): StudioPanelsState {
  switch (action.type) {
    case "styleCaption":
      return {
        ...state,
        editingCaptionPage: action.id ? null : state.editingCaptionPage,
        styleAfterCreated: action.afterCreated ?? false,
        stylingCaptionId: action.id,
      };
    case "editCaption":
      return {
        ...state,
        editingCaptionPage: action.id ? null : state.editingCaptionPage,
        editingCaptionId: action.id,
      };
    case "editWordsFromStyle":
      return {
        ...state,
        stylingCaptionId: null,
        editingCaptionId: action.id,
      };
    case "styleText":
      return {
        ...state,
        editingTextId: action.id ? null : state.editingTextId,
        stylingTextId: action.id,
      };
    case "colorIcon":
      return { ...state, coloringIconId: action.id };
    case "setEditingTextId":
      return {
        ...state,
        editingTextId: resolve(state.editingTextId, action.value),
      };
    case "setEditingCaptionPage":
      return {
        ...state,
        editingCaptionPage: resolve(state.editingCaptionPage, action.value),
      };
    case "startCaptionPageEdit":
      return {
        ...state,
        editingTextId: null,
        editingCaptionPage: action.target,
      };
    case "setAddOpen":
      return { ...state, addOpen: action.open };
    case "setEditOpen":
      return { ...state, editOpen: action.open };
    case "setTimingOpen":
      return { ...state, timingOpen: action.open };
    case "setAnimationOpen":
      return { ...state, animationOpen: action.open };
    case "setAdding": {
      const adding = resolve(state.adding, action.value);
      return {
        ...state,
        adding,
        brandUsed: state.brandUsed || adding === "brand",
      };
    }
    case "clearInline":
      if (state.editingTextId === null && state.editingCaptionPage === null) {
        return state;
      }
      return { ...state, editingTextId: null, editingCaptionPage: null };
  }
}

/**
 * Coordinates the editor's panels, sheets, and inline editors in a single reducer
 * so mutually exclusive transitions happen atomically without cascading renders.
 */
export function useStudioPanels() {
  const [state, dispatch] = useReducer(studioPanelsReducer, INITIAL_STATE);

  const setEditingTextId: Dispatch<SetStateAction<string | null>> = useCallback(
    (value) => dispatch({ type: "setEditingTextId", value }),
    [],
  );
  const setEditingCaptionPage: Dispatch<SetStateAction<CaptionPageTarget | null>> =
    useCallback(
      (value) => dispatch({ type: "setEditingCaptionPage", value }),
      [],
    );
  const setAdding: Dispatch<SetStateAction<string | null>> = useCallback(
    (value) => dispatch({ type: "setAdding", value }),
    [],
  );

  return {
    panels: state,
    setEditingTextId,
    setEditingCaptionPage,
    setAdding,
    openStyleCaption: useCallback(
      (id: string | null, afterCreated = false) =>
        dispatch({ type: "styleCaption", id, afterCreated }),
      [],
    ),
    openEditCaption: useCallback(
      (id: string | null) => dispatch({ type: "editCaption", id }),
      [],
    ),
    editWordsFromStyle: useCallback(
      (id: string) => dispatch({ type: "editWordsFromStyle", id }),
      [],
    ),
    openStyleText: useCallback(
      (id: string | null) => dispatch({ type: "styleText", id }),
      [],
    ),
    openColorIcon: useCallback(
      (id: string | null) => dispatch({ type: "colorIcon", id }),
      [],
    ),
    startCaptionPageEdit: useCallback(
      (target: CaptionPageTarget) =>
        dispatch({ type: "startCaptionPageEdit", target }),
      [],
    ),
    setAddOpen: useCallback(
      (open: boolean) => dispatch({ type: "setAddOpen", open }),
      [],
    ),
    setEditOpen: useCallback(
      (open: boolean) => dispatch({ type: "setEditOpen", open }),
      [],
    ),
    setTimingOpen: useCallback(
      (open: boolean) => dispatch({ type: "setTimingOpen", open }),
      [],
    ),
    setAnimationOpen: useCallback(
      (open: boolean) => dispatch({ type: "setAnimationOpen", open }),
      [],
    ),
    clearInline: useCallback(() => dispatch({ type: "clearInline" }), []),
  };
}
