import { useEffect, useMemo, type FC, type PropsWithChildren } from "react";
import createClient from "openapi-react-query";
import { selectAtom } from "jotai/utils";
import { useAtom } from "jotai";

import { appContext } from "./context";

import { apiClient } from "@/shared/api";
import { globalAtom } from "@/shared/state";

interface AppProviderProps {}

/** The browser chrome colour of each theme; a meta tag cannot read a CSS token. */
const CHROME_COLOR = { dark: "#08090d", light: "#f5f6fb" } as const;

const themeAtom = selectAtom(globalAtom, (val) => val.theme);

const AppContextProvider: FC<PropsWithChildren<AppProviderProps>> = ({
  children,
}) => {
  const apiHook = useMemo(() => createClient(apiClient), []);
  const [myTheme] = useAtom(themeAtom);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(myTheme);
    root.style.background = "var(--background)";
    root.style.colorScheme = myTheme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", CHROME_COLOR[myTheme]);
  }, [myTheme]);

  return (
    <appContext.Provider
      value={{
        apiHook,
      }}
    >
      {children}
    </appContext.Provider>
  );
};

export default AppContextProvider;
