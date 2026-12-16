import { useEffect, useMemo, type FC, type PropsWithChildren } from "react";
import { selectAtom } from "jotai/utils";
import { useAtom } from "jotai";

import { appContext } from "./context";

import { rqClient } from "@/shared/api";
import { globalAtom } from "@/shared/state";
import type { Theme } from "@/shared/utils/consts-only";

interface AppProviderProps {}

/** The browser chrome colour of each theme; a meta tag cannot read a CSS token. */
const CHROME_COLOR = { dark: "#08090d", light: "#f5f6fb" } as const;

const themeAtom = selectAtom(globalAtom, (val) => val.theme);

const resolveTheme = (theme: Theme): "light" | "dark" => {
  if (theme !== "system") return theme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const applyTheme = (resolved: "light" | "dark") => {
  const root = window.document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(resolved);
  root.style.background = "var(--background)";
  root.style.colorScheme = resolved;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", CHROME_COLOR[resolved]);
};

const AppContextProvider: FC<PropsWithChildren<AppProviderProps>> = ({
  children,
}) => {
  const [myTheme] = useAtom(themeAtom);

  useEffect(() => {
    applyTheme(resolveTheme(myTheme));
    if (myTheme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme(media.matches ? "dark" : "light");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [myTheme]);

  const contextValue = useMemo(() => ({ apiHook: rqClient }), []);

  return (
    <appContext.Provider value={contextValue}>
      {children}
    </appContext.Provider>
  );
};

export default AppContextProvider;
