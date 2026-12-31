import { SystemBars, SystemBarsStyle } from "@capacitor/core";

/** Keeps the clock and icons of Android's bars readable on the app's own theme, which may differ from the phone's.
 * A screen that is dark in both themes says so with `data-system-bars="dark"` on <html>. */
export function matchSystemBarsToTheme() {
  const root = document.documentElement;
  let shown: SystemBarsStyle | undefined;
  const update = () => {
    const isLight =
      root.classList.contains("light") && root.dataset.systemBars !== "dark";
    const style = isLight ? SystemBarsStyle.Light : SystemBarsStyle.Dark;
    if (style === shown) return;
    shown = style;
    void SystemBars.setStyle({ style });
  };
  update();
  new MutationObserver(update).observe(root, {
    attributeFilter: ["class", "data-system-bars"],
  });
}
