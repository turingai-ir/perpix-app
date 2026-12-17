import type { ComponentType } from "react";

import { isAppUpdateAvailable } from "./version-check";

type DefaultRouteModule = { default: ComponentType };

const reloadStorageKey = "perpix:dynamic-import-reload";
const reloadCooldownMs = 30_000;
const dynamicImportFailurePattern =
  /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS|Failed to load module script|Strict MIME type checking|Expected a JavaScript-or-Wasm module script|ChunkLoadError|Loading (?:CSS )?chunk|Load failed/i;

export function isChunkLoadError(error: unknown): boolean {
  if (error instanceof Error) {
    return (
      error.name === "ChunkLoadError" ||
      dynamicImportFailurePattern.test(error.message)
    );
  }
  if (typeof error === "string") {
    return dynamicImportFailurePattern.test(error);
  }
  return false;
}

export function forceReloadApp(): void {
  try {
    window.sessionStorage.setItem(reloadStorageKey, String(Date.now()));
  } catch {
    // Ignore storage errors in restricted WebViews.
  }
  window.location.reload();
}

export function reloadOnce(): boolean {
  try {
    const previous = window.sessionStorage.getItem(reloadStorageKey);
    const previousAt = previous ? Number(previous) : 0;
    if (
      previous === "true" ||
      (Number.isFinite(previousAt) &&
        previousAt > 0 &&
        Date.now() - previousAt < reloadCooldownMs)
    ) {
      return false;
    }

    window.sessionStorage.setItem(reloadStorageKey, String(Date.now()));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

export async function loadRouteModule<T = DefaultRouteModule>(
  importRouteModule: () => Promise<T>,
): Promise<T> {
  // If a newer deployment was already detected, reload cleanly before fetching stale chunks.
  if (isAppUpdateAvailable() && reloadOnce()) {
    return new Promise<never>(() => undefined);
  }

  try {
    return await importRouteModule();
  } catch (error) {
    if (isChunkLoadError(error) && reloadOnce()) {
      return new Promise<never>(() => undefined);
    }

    throw error;
  }
}


/**
 * Vite reports a failed preload of any dynamic import (a `lazy()` component, not only a route) with this event.
 * After a deployment the open page still asks for files of the build before, so it is reloaded once to get the new one.
 */
export function recoverFromPreloadErrors() {
  window.addEventListener("vite:preloadError", (event) => {
    if (reloadOnce()) event.preventDefault();
  });
}
