import { App } from "@capacitor/app";

const HANDLED_KEY = "perpix-launch-url";

/** The page inside the app a link from outside may open, or null. Any app can send one, so only payments pass. */
export function pathFromAppLink(link: string, origin: string): string | null {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  const isPayment = /^\/payment\/verify\/[0-9a-f-]{36}$/i.test(url.pathname);
  return url.origin === origin && isPayment ? url.pathname : null;
}

export interface AppLinkHandlers {
  /** The link started the app: nothing is on the screen yet, so the router only changes its first page. */
  openAtStart: (path: string) => void;
  /** The user comes back from the bank: a fresh page, as in a browser, leaves no checkout dialog open over it. */
  openWhileRunning: (path: string) => void;
}

export async function listenToAppLinks(handlers: AppLinkHandlers) {
  const { origin } = window.location;
  await App.addListener("appUrlOpen", ({ url }) => {
    const path = pathFromAppLink(url, origin);
    if (path) handlers.openWhileRunning(path);
  });
  // The link that started the app stays its launch address across reloads: follow it once.
  const launch = await App.getLaunchUrl();
  if (!launch || sessionStorage.getItem(HANDLED_KEY) === launch.url) return;
  sessionStorage.setItem(HANDLED_KEY, launch.url);
  const path = pathFromAppLink(launch.url, origin);
  if (path) handlers.openAtStart(path);
}
