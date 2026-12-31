import { registerPlugin } from "@capacitor/core";

const CookieStore = registerPlugin<{ flush(): Promise<void> }>("CookieStore");

/**
 * Writes the cookies to disk now. The server rotates the refresh cookie and takes an old one for stolen, so an app
 * closed before the WebView has saved the new one would come back signed out.
 */
export const persistCookies = () => CookieStore.flush();
