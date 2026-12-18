import { useMemo, useState } from "react";

import {
  useInfiniteUserFiles,
  userFilesPageLimit,
} from "@/features/file-manager";
import { useInfiniteScroll } from "@/shared/hooks/use-infinite-scroll";

import { getPref, setPref } from "@/shared/lib/app-storage";
import { galleryContentTypes, getGalleryFiles } from "../model/gallery";
import type { GalleryFilter } from "../model/types";

function readFilter(): GalleryFilter {
  const val = getPref<string>("gallery:filter", "all");
  if (val === "all" || val === "image" || val === "video") return val;
  return "all";
}

export const useGalleryFiles = () => {
  const [activeFilter, setActiveFilterState] =
    useState<GalleryFilter>(readFilter);
  const setActiveFilter = (next: GalleryFilter) => {
    setActiveFilterState(next);
    setPref("gallery:filter", next);
  };
  const userFilesState = useInfiniteUserFiles({
    contentTypes: galleryContentTypes[activeFilter],
    limit: userFilesPageLimit,
  }).getUserFilesState;

  const files = useMemo(
    () => getGalleryFiles(userFilesState.data?.pages),
    [userFilesState.data?.pages],
  );
  const fetchMoreFiles = () => {
    if (
      userFilesState.hasNextPage &&
      !userFilesState.isFetchingNextPage &&
      !userFilesState.isPending &&
      !userFilesState.isError
    ) {
      userFilesState.fetchNextPage();
    }
  };

  const loadMoreRef = useInfiniteScroll<HTMLDivElement>({
    offset: 600,
    disabled: !userFilesState.hasNextPage || userFilesState.isError,
    loading: userFilesState.isPending || userFilesState.isFetchingNextPage,
    onTrigger: fetchMoreFiles,
  });

  return {
    activeFilter,
    files,
    loadMoreRef,
    setActiveFilter,
    userFilesState,
  };
};
