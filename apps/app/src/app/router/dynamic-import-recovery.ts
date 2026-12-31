import type { ComponentType } from "react";

import { isAppUpdateAvailable } from "./version-check";

type DefaultRouteModule = { default: ComponentType };

const reloadStorageKey = "perpix:dynamic-import-reload";
const reloadCooldownMs = 10 * 60_000;
const dynamicImportFailurePattern =
  /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS|Failed to load module script|Strict MIME type checking|Expected a JavaScript-or-Wasm module script|ChunkLoadError|Loading (?:CSS )?chunk|Load failed/i;

let backgroundPreloadCount = 0;

export function setBackgroundPreloading(active: boolean): void {
  backgroundPreloadCount = active
    ? backgroundPreloadCount + 1
    : Math.max(0, backgroundPreloadCount - 1);
}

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

function getBuildId(): string {
  return typeof __APP_BUILD_ID__ === "string" ? __APP_BUILD_ID__ : "dev";
}

function markReloadAttempt(): void {
  try {
    window.sessionStorage.setItem(
      reloadStorageKey,
      `${getBuildId()}|${Date.now()}`,
    );
  } catch {
    // Ignore storage errors in restricted WebViews.
  }
}

export function forceReloadApp(): void {
  markReloadAttempt();
  window.location.reload();
}

export function reloadOnce(): boolean {
  try {
    const previous = window.sessionStorage.getItem(reloadStorageKey);
    if (previous) {
      const [prevBuildId, prevTsRaw] = previous.split("|");
      const prevTs = Number(prevTsRaw);
      // Never auto-reload more than once from the same build ID in a tab session.
      if (prevBuildId === getBuildId()) {
        return false;
      }
      if (Number.isFinite(prevTs) && Date.now() - prevTs < reloadCooldownMs) {
        return false;
      }
    }

    markReloadAttempt();
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

export async function loadRouteModule<T = DefaultRouteModule>(
  importRouteModule: () => Promise<T>,
): Promise<T> {
  // If a newer deployment was already detected, reload cleanly once before fetching stale chunks.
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
 * Background idle preloads never trigger a page reload; only user-initiated navigations/actions do.
 */
export function recoverFromPreloadErrors() {
  window.addEventListener("vite:preloadError", (event) => {
    if (backgroundPreloadCount > 0) {
      event.preventDefault();
      return;
    }
    if (reloadOnce()) event.preventDefault();
  });
}
