import { lazy, Suspense, type FC } from "react";
import {
  CircleAlertIcon,
  ImageIcon,
  SearchIcon,
} from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { loadRouteModule } from "@/app/router/dynamic-import-recovery";
import { GalleryFileCard } from "./gallery-file-card";
import { GalleryHeader } from "./gallery-header";
import { GalleryToolbar } from "./gallery-toolbar";
import { GalleryGrid } from "./gallery-grid";
const GalleryViewer = lazy(() =>
  loadRouteModule(() =>
    import("./gallery-viewer").then((module) => ({
      default: module.GalleryViewer,
    })),
  ),
);
import { GallerySkeleton } from "./gallery-skeleton";
import { GalleryState } from "./gallery-state";
import { useGallery } from "../hooks/use-gallery";

export const GalleryPage: FC = () => {
  const {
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
  } = useGallery();

  return (
    <div
      data-gallery-page
      className="relative isolate mx-auto min-h-full w-full max-w-[1800px] min-w-0 overflow-clip p-[clamp(12px,3vw,40px)] pt-[max(env(safe-area-inset-top),clamp(12px,3vw,40px))] [-webkit-tap-highlight-color:transparent] max-md:px-3"
    >
      <GalleryHeader
        refreshing={userFilesState.isFetching}
        onRefresh={() => userFilesState.refetch()}
      />
      <GalleryToolbar
        activeFilter={activeFilter}
        onFilter={setActiveFilter}
        search={search}
        onSearch={setSearch}
        sort={sort}
        onSort={setSort}
        compact={compact}
        onCompact={setCompact}
        count={files.length}
      />
      {userFilesState.isPending && files.length === 0 ? (
        <GallerySkeleton />
      ) : null}
      {userFilesState.isError ? (
        <div role="alert" className="mb-6 space-y-3 rounded-2xl border p-5">
          <p className="flex items-center gap-2">
            <CircleAlertIcon className="size-5" />
            {t("pages.gallery.error.description")}
          </p>
          <Button
            variant="outline"
            className="h-touch"
            disabled={userFilesState.isFetching}
            onClick={() => userFilesState.refetch()}
          >
            {t("pages.gallery.actions.refresh")}
          </Button>
        </div>
      ) : null}
      {isEmpty ? (
        <GalleryState
          icon={<ImageIcon className="size-8" />}
          title={t("pages.gallery.empty.title")}
          description={t("pages.gallery.empty.description")}
        />
      ) : null}
      {isSearchEmpty ? (
        <GalleryState
          icon={<SearchIcon className="size-8" />}
          title={t("pages.gallery.studio.noResults")}
          description={t("pages.gallery.studio.noResultsHint")}
        />
      ) : null}
      <GalleryGrid compact={compact}>
        {visible.map((file, index) => (
          <GalleryFileCard
            key={file.uuid}
            file={file}
            index={index}
            compact={compact}
            onOpen={handleOpenViewer}
          />
        ))}
      </GalleryGrid>
      {userFilesState.hasNextPage ? (
        <div
          ref={search.trim() ? undefined : loadMoreRef}
          className="flex min-h-24 items-center justify-center"
        >
          <Button
            variant="outline"
            className="h-touch"
            disabled={userFilesState.isFetching}
            onClick={() => userFilesState.fetchNextPage()}
          >
            {t(
              userFilesState.isFetchingNextPage
                ? "pages.gallery.loadingMore"
                : "pages.gallery.studio.loadMore",
            )}
          </Button>
        </div>
      ) : null}
      {!userFilesState.hasNextPage && files.length > 0 ? (
        <p className="py-8 text-center text-xs text-muted-foreground">
          {t("pages.gallery.studio.end")}
        </p>
      ) : null}
      {selected ? (
        <Suspense fallback={null}>
          <GalleryViewer
            files={visible}
            selected={selected}
            onSelect={setSelected}
            onClose={handleCloseViewer}
            trigger={trigger}
          />
        </Suspense>
      ) : null}
    </div>
  );
};

export default GalleryPage;
