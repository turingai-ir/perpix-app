import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { useAppTranslate } from "@/shared/hooks";
import { useBackDismiss } from "@/shared/hooks/use-back-dismiss";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useGalleryFiles } from "./use-gallery-files";

const SORT_KEY = "perpix:gallery-sort";
const COMPACT_KEY = "perpix:gallery-compact";

function readSort(): string {
  try {
    return window.sessionStorage.getItem(SORT_KEY) || "original";
  } catch {
    return "original";
  }
}

function readCompact(): boolean {
  try {
    return window.sessionStorage.getItem(COMPACT_KEY) === "1";
  } catch {
    return false;
  }
}

export function useGallery() {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { activeFilter, files, setActiveFilter, userFilesState, loadMoreRef } =
    useGalleryFiles();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [sort, setSortState] = useState(readSort);
  const [compact, setCompactState] = useState(readCompact);
  const [selected, setSelected] = useState<string | null>(null);
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);

  const setSort = useCallback((value: string) => {
    setSortState(value);
    try {
      window.sessionStorage.setItem(SORT_KEY, value);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const setCompact = useCallback((value: boolean) => {
    setCompactState(value);
    try {
      window.sessionStorage.setItem(COMPACT_KEY, value ? "1" : "0");
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const visible = useMemo(() => {
    const query = deferredSearch.trim().normalize("NFKC").toLocaleLowerCase();
    const result = files.filter((file) =>
      (file.file_name || "")
        .normalize("NFKC")
        .toLocaleLowerCase()
        .includes(query),
    );

    if (sort === "name") {
      result.sort((a, b) =>
        (a.file_name || "").localeCompare(b.file_name || "", "fa", {
          numeric: true,
        }),
      );
    }

    if (sort === "size") {
      result.sort((a, b) => (b.file_size || 0) - (a.file_size || 0));
    }

    return result;
  }, [files, deferredSearch, sort]);

  const isEmpty =
    !userFilesState.isPending && !userFilesState.isError && files.length === 0;

  const isSearchEmpty = files.length > 0 && visible.length === 0;

  const handleOpenViewer = useCallback(
    (uuid: string, element: HTMLButtonElement) => {
      setTrigger(element);
      setSelected(uuid);
    },
    [],
  );

  const handleCloseViewer = useCallback(() => {
    setSelected(null);
  }, []);

  useBackDismiss(selected !== null, handleCloseViewer);

  return {
    t,
    activeFilter,
    setActiveFilter,
    files,
    visible,
    search,
    setSearch,
    sort,
    setSort,
    compact,
    setCompact,
    isEmpty,
    isSearchEmpty,
    userFilesState,
    loadMoreRef,
    selected,
    setSelected,
    trigger,
    handleOpenViewer,
    handleCloseViewer,
  };
}
