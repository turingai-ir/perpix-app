import { lazy, Suspense, type FC } from "react";
import {
  ImageIcon,
  SearchIcon,
} from "@animateicons/react/lucide";
import {
  Alert,
  AlertAction,
  AlertDescription,
} from "@perpix/ui/components/alert";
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
      className="relative isolate mx-auto min-h-full w-full max-w-7xl min-w-0 overflow-clip px-3 pt-[max(env(safe-area-inset-top),0.75rem)] pb-inset-lg md:px-6 lg:py-6"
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
        <Alert variant="destructive" role="alert" className="mb-6">
          <AlertDescription>
            {t("pages.gallery.error.description")}
          </AlertDescription>
          <AlertAction>
            <Button
              size="sm"
              variant="outline"
              disabled={userFilesState.isFetching}
              onClick={() => userFilesState.refetch()}
            >
              {t("pages.gallery.actions.refresh")}
            </Button>
          </AlertAction>
        </Alert>
      ) : null}
      {isEmpty ? (
        <GalleryState
          icon={<ImageIcon />}
          title={t("pages.gallery.empty.title")}
          description={t("pages.gallery.empty.description")}
        />
      ) : null}
      {isSearchEmpty ? (
        <GalleryState
          icon={<SearchIcon />}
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
        <p className="py-8 text-center text-footnote text-muted-foreground">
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
