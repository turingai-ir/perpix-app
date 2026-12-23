import { SystemBars, SystemBarsStyle } from "@capacitor/core";

/** Keeps the clock and icons of Android's bars readable on the app's own theme, which may differ from the phone's. */
export function matchSystemBarsToTheme() {
  const root = document.documentElement;
  let shown: SystemBarsStyle | undefined;
  const update = () => {
    const style = root.classList.contains("light")
      ? SystemBarsStyle.Light
      : SystemBarsStyle.Dark;
    if (style === shown) return;
    shown = style;
    void SystemBars.setStyle({ style });
  };
  update();
  new MutationObserver(update).observe(root, { attributeFilter: ["class"] });
}
