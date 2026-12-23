import { useSyncExternalStore } from "react";

export interface KeyboardViewport {
  /** A text field is focused and the on-screen keyboard covers a good part of the screen. */
  open: boolean;
  /** Height of what is visible above the keyboard, in px (0 while closed). */
  height: number;
  /** How far the keyboard covers the layout viewport, in px; 0 where the layout already resizes. */
  inset: number;
}

const CLOSED: KeyboardViewport = { open: false, height: 0, inset: 0 };
/** The keyboard counts as open once the visible height falls under this share of the tallest height seen. */
const OPEN_RATIO = 0.8;
const NON_TEXT_INPUTS = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "radio",
  "range",
  "reset",
  "submit",
]);

const listeners = new Set<() => void>();
let snapshot = CLOSED;
let baseline = 0;
let baselineWidth = 0;

function isTextField(element: Element | null) {
  if (element instanceof HTMLTextAreaElement) return true;
  if (element instanceof HTMLInputElement) {
    return !NON_TEXT_INPUTS.has(element.type);
  }
  return element instanceof HTMLElement && element.isContentEditable;
}

function measure(): KeyboardViewport {
  const viewport = window.visualViewport;
  if (!viewport) return CLOSED;
  if (Math.abs(window.innerWidth - baselineWidth) > 1) {
    baselineWidth = window.innerWidth;
    baseline = 0;
  }
  baseline = Math.max(baseline, window.innerHeight, viewport.height);
  const open =
    isTextField(document.activeElement) &&
    viewport.height < baseline * OPEN_RATIO;
  if (!open) return CLOSED;
  return {
    open,
    height: Math.round(viewport.height),
    inset: Math.max(
      0,
      Math.round(window.innerHeight - viewport.height - viewport.offsetTop),
    ),
  };
}

/** Mirrors the state on `<html>` so panels rendered in portals can size themselves with CSS alone. */
function publish(next: KeyboardViewport) {
  const root = document.documentElement;
  if (!next.open) {
    delete root.dataset.keyboard;
    root.style.removeProperty("--vv-h");
    root.style.removeProperty("--kb-inset");
    return;
  }
  root.dataset.keyboard = "";
  root.style.setProperty("--vv-h", `${next.height}px`);
  root.style.setProperty("--kb-inset", `${next.inset}px`);
}

function update() {
  const next = measure();
  if (
    next.open === snapshot.open &&
    next.height === snapshot.height &&
    next.inset === snapshot.inset
  ) {
    return;
  }
  snapshot = next;
  publish(next);
  listeners.forEach((listener) => listener());
}

/** Focus moves before the keyboard animates, so measure again once the browser has settled. */
function updateSoon() {
  update();
  window.setTimeout(update, 120);
  window.setTimeout(update, 400);
}

function attach() {
  const viewport = window.visualViewport;
  update();
  viewport?.addEventListener("resize", update);
  viewport?.addEventListener("scroll", update);
  window.addEventListener("resize", update);
  document.addEventListener("focusin", updateSoon);
  document.addEventListener("focusout", updateSoon);
  return () => {
    viewport?.removeEventListener("resize", update);
    viewport?.removeEventListener("scroll", update);
    window.removeEventListener("resize", update);
    document.removeEventListener("focusin", updateSoon);
    document.removeEventListener("focusout", updateSoon);
    snapshot = CLOSED;
    publish(CLOSED);
  };
}

let detach: (() => void) | undefined;

function subscribe(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  if (listeners.size === 0) detach = attach();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      detach?.();
      detach = undefined;
    }
  };
}

const getSnapshot = () => snapshot;
const getServerSnapshot = () => CLOSED;

/**
 * Whether the on-screen keyboard is up, and how much room is left above it. Uses the visual viewport,
 * because iOS does not shrink the layout viewport (`dvh`) for the keyboard and Android only sometimes does.
 * While open, `<html>` carries `data-keyboard` and the `--vv-h` and `--kb-inset` variables.
 */
export function useKeyboardViewport(): KeyboardViewport {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
