import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { useState } from "react";
import { Link as RouterLink } from "react-router";
import {
  ArrowUpLeftIcon,
  AudioLinesIcon,
  ImageIcon,
  VideoIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { EmptyState } from "@perpix/ui/components/empty-state";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@perpix/ui/components/sheet";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import type { FilePreviewUrls, UserFileItem } from "@/features/file-manager";
import { ErrorState } from "@/shared/components/error-state";
import { useAppTranslate, useViewportBreakpoint } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { AREA_HUES } from "@/shared/lib/area-hues";
import { DashboardFileVisual } from "./dashboard-file-visual";
import { DashboardSectionHeader } from "./dashboard-parts";

const UUID_FILE_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(\.[a-z0-9]+)?$/i;

function humanFileName(
  name: string | null | undefined,
  t: (key: string) => string,
): string {
  if (!name) return "";
  if (!UUID_FILE_RE.test(name)) return name;
  if (/\.(mp3|wav|ogg|m4a|aac)$/i.test(name)) {
    return t("pages.root.dashboard.files.types.audio");
  }
  if (/\.(mp4|webm|mov|mkv)$/i.test(name)) {
    return t("pages.root.dashboard.files.types.video");
  }
  return t("pages.root.dashboard.files.types.image");
}

interface DashboardFilesProps {
  files: readonly UserFileItem[];
  isLoading: boolean;
  isError?: boolean;
  onRetry?: () => void;
  previews: Record<string, FilePreviewUrls>;
}

export function DashboardFiles({
  files,
  isLoading,
  isError = false,
  onRetry,
  previews,
}: DashboardFilesProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { md } = useViewportBreakpoint();
  const [selected, setSelected] = useState<UserFileItem | null>(null);

  if (isLoading) {
    return (
      <section aria-label={t("pages.root.dashboard.files.title")}>
        <Skeleton className="mb-3 h-7 w-40 rounded-control" />
        <div className="-mx-3 flex gap-3 overflow-x-auto px-3 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0">
          <Skeleton className="aspect-4/3 w-44 shrink-0 rounded-card sm:col-span-2 sm:aspect-2/1 sm:w-full" />
          <Skeleton className="aspect-4/3 w-44 shrink-0 rounded-card sm:w-full" />
          <Skeleton className="aspect-4/3 w-44 shrink-0 rounded-card sm:w-full" />
        </div>
      </section>
    );
  }

  const selectedName =
    humanFileName(selected?.file_name, t) || t("common.emptyTitle");
  const selectedPreview = selected?.uuid ? previews[selected.uuid] : undefined;

  return (
    <section aria-labelledby="files-heading" className="min-w-0">
      <DashboardSectionHeader
        eyebrow={t("pages.root.dashboard.files.eyebrow")}
        title={t("pages.root.dashboard.files.title")}
        titleId="files-heading"
        action={
          <Button
            size="xs"
            shape="pill"
            variant="ghost"
            nativeButton={false}
            render={
              <RouterLink to={APP_ROUTES_KEY.gallery.path} viewTransition />
            }
          >
            {t("pages.root.dashboard.actions.viewAll")}
            <ArrowUpLeftIcon aria-hidden />
          </Button>
        }
      />

      {isError && files.length === 0 ? (
        <ErrorState
          layout="inline"
          description={t("pages.root.dashboard.partialError")}
          onRetry={onRetry}
        />
      ) : files.length ? (
        <ScrollArea
          orientation="horizontal"
          className="-mx-3 sm:mx-0"
          viewportClassName="px-3 pb-3 sm:px-0 sm:pb-0"
        >
          <div className="flex snap-x snap-mandatory gap-3 sm:grid sm:grid-cols-3">
            {files.slice(0, 6).map((file) => {
              const name = file.file_name ?? "";
              const isAudio = /\.(mp3|wav|ogg|m4a|aac)$/i.test(name);
              const isVideo = /\.(mp4|webm|mov|mkv)$/i.test(name);
              const FileIcon = isAudio
                ? AudioLinesIcon
                : isVideo
                  ? VideoIcon
                  : ImageIcon;
              const label = humanFileName(name, t) || t("common.emptyTitle");
              return (
                <Card
                  key={file.uuid}
                  variant="flat"
                  padding="none"
                  interactive
                  render={<button type="button" />}
                  onClick={() => setSelected(file)}
                  className="group relative w-44 shrink-0 snap-start overflow-hidden text-start sm:w-full"
                >
                  <div className="aspect-4/3 w-full overflow-hidden bg-night/30">
                    <DashboardFileVisual
                      file={file}
                      preview={file.uuid ? previews[file.uuid] : undefined}
                    />
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-night/70 via-night/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex min-w-0 items-center gap-2 p-3">
                    <FileIcon
                      className="size-4 shrink-0 text-primary"
                      aria-hidden
                    />
                    <Typography
                      variant="footnote"
                      weight="medium"
                      truncate
                      className="text-night-foreground"
                    >
                      {label}
                    </Typography>
                  </div>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      ) : (
        <Card variant="flat" padding="none">
          <EmptyState
            size="sm"
            icon={<ImageIcon />}
            hue={AREA_HUES.gallery}
            title={t("pages.root.dashboard.files.empty")}
          />
        </Card>
      )}

      {md ? (
        <Dialog
          open={Boolean(selected)}
          onOpenChange={(open) => !open && setSelected(null)}
        >
          <DialogContent closeLabel={t("common.close")} size="lg">
            <DialogHeader>
              <DialogTitle>{selectedName}</DialogTitle>
            </DialogHeader>
            <DialogBody>
              {selected ? (
                <div className="aspect-video w-full overflow-hidden rounded-card bg-night/30">
                  <DashboardFileVisual
                    file={selected}
                    preview={selectedPreview}
                  />
                </div>
              ) : null}
            </DialogBody>
            <DialogFooter>
              <Button
                variant="tinted"
                render={
                  <RouterLink
                    to={APP_ROUTES_KEY.gallery.path}
                    viewTransition
                    onClick={() => setSelected(null)}
                  />
                }
              >
                {t("pages.root.dashboard.actions.viewAll")}
                <ArrowUpLeftIcon aria-hidden />
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : (
        <Sheet
          open={Boolean(selected)}
          onOpenChange={(open) => !open && setSelected(null)}
        >
          <SheetContent closeLabel={t("common.close")}>
            <SheetHeader>
              <SheetTitle>{selectedName}</SheetTitle>
            </SheetHeader>
            <SheetBody>
              {selected ? (
                <div className="aspect-video w-full overflow-hidden rounded-card bg-night/30">
                  <DashboardFileVisual
                    file={selected}
                    preview={selectedPreview}
                  />
                </div>
              ) : null}
            </SheetBody>
            <SheetFooter>
              <Button
                variant="tinted"
                className="w-full"
                render={
                  <RouterLink
                    to={APP_ROUTES_KEY.gallery.path}
                    viewTransition
                    onClick={() => setSelected(null)}
                  />
                }
              >
                {t("pages.root.dashboard.actions.viewAll")}
                <ArrowUpLeftIcon aria-hidden />
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      )}
    </section>
  );
}
