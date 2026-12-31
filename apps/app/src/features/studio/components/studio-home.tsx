import { useState } from "react";
import { useNavigate } from "react-router";
import {
  ClapperboardIcon,
  PlusIcon,
  SettingsIcon,
  StoreIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { PageHeader } from "@perpix/ui/components/page-header";
import { Typography } from "@perpix/ui/components/typography";
import { studioDesignPath } from "@/app/router/routes";
import { useAppTranslate, useInfiniteScroll } from "@/shared/hooks";
import { AREA_HUES } from "@/shared/lib/area-hues";
import { isOnOverlayEntry } from "@/shared/hooks/use-back-dismiss";
import { useSettingsSync } from "../hooks/use-settings-sync";
import {
  useCreateVideoDesign,
  type PickedCreateVideo,
} from "../hooks/use-create-video-design";
import { useDesignActions } from "../hooks/use-design-actions";
import { useStartVideo } from "../hooks/use-start-video";
import { useStorageSweep } from "../hooks/use-storage-sweep";
import { useDesigns } from "../hooks/use-designs";
import type { DesignSummary, NewDesign } from "../model/design";
import {
  requestCaptions,
  type SpeechOptions,
} from "../objects/caption/caption-request";
import { BrandSettingsPanel } from "./brand/brand-settings-panel";
import { CreateDesignPanel } from "./create-design-panel";
import { DeleteDesignPanel } from "./delete-design-panel";
import { DesignGrid, DesignGridSkeleton } from "./design-grid";
import { DesignsError } from "./designs-error";
import { DesignsEmpty } from "./designs-empty";
import { HomeScreenNotice } from "./home-screen-notice";
import { RenameDesignPanel } from "./rename-design-panel";
import { StudioSettingsPanel } from "./studio-settings-panel";

/** Studio v2's home: the user's designs, newest change first. */
export function StudioHome() {
  const { t } = useAppTranslate();
  useSettingsSync();
  const navigate = useNavigate();
  const designs = useDesigns();
  const { create, rename, remove } = useDesignActions();
  const { createFromVideo, isPending: creatingVideo } = useCreateVideoDesign();
  const { startVideo, isReady, clearStartVideo } = useStartVideo();
  const [creating, setCreating] = useState(startVideo !== null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [brandOpen, setBrandOpen] = useState(false);
  const [opening, setOpening] = useState(false);
  const [renaming, setRenaming] = useState<DesignSummary | null>(null);
  const [deleting, setDeleting] = useState<DesignSummary | null>(null);

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = designs;
  useStorageSweep({
    designs: designs.data,
    // Absence from a list proves nothing unless every page was read.
    complete:
      designs.isSuccess && !hasNextPage && !designs.isFetchNextPageError,
  });
  const sentinel = useInfiniteScroll<HTMLDivElement>({
    offset: 240,
    disabled: !hasNextPage,
    loading: isFetchingNextPage,
    onTrigger: () => void fetchNextPage(),
  });

  // From the "new video" panel the editor takes the place of the panel's own history entry.
  const open = (design: { uuid: string }) =>
    navigate(studioDesignPath(design.uuid), { replace: isOnOverlayEntry() });
  // The panel stays open and busy until the editor is there, so nothing can be pressed twice in between.
  const openMade = async (design: { uuid: string }) => {
    setOpening(true);
    await open(design);
    setOpening(false);
    setCreating(false);
  };
  const submitEmpty = (design: NewDesign) =>
    create.mutate(design, {
      onSuccess: (made) => void openMade(made),
    });
  const submitVideo = async (
    title: string,
    video: PickedCreateVideo,
    speech: SpeechOptions | null,
  ) => {
    const made = await createFromVideo(title, video);
    if (!made) return;
    if (speech) requestCaptions(made.uuid, speech);
    await openMade(made);
  };
  const startCreate = () => setCreating(true);
  const isEmpty = designs.isSuccess && designs.data.length === 0;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 pt-[max(env(safe-area-inset-top),0.75rem)] pb-8 sm:gap-5 sm:px-5 sm:py-6">
      <PageHeader
        title={t("features.studio.list.title")}
        icon={<ClapperboardIcon />}
        hue={AREA_HUES.studio}
        // The empty page has its own create button; settings stay reachable either way.
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="subtle"
              size="sm"
              aria-label={t("features.studio.brand.title")}
              onClick={() => setBrandOpen(true)}
            >
              <StoreIcon aria-hidden />
              <span className="hidden sm:inline">
                {t("features.studio.brand.title")}
              </span>
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("features.studio.settings.title")}
              onClick={() => setSettingsOpen(true)}
            >
              <SettingsIcon aria-hidden />
            </Button>
            {isEmpty ? null : (
              <Button variant="tinted" size="sm" onClick={startCreate}>
                <PlusIcon aria-hidden />
                {t("features.studio.list.create")}
              </Button>
            )}
          </div>
        }
      />
      {designs.isSuccess ? (
        <HomeScreenNotice hasDesigns={designs.data.length > 0} />
      ) : null}
      {designs.isPending ? <DesignGridSkeleton /> : null}
      {designs.isError ? (
        <DesignsError onRetry={() => void designs.refetch()} />
      ) : null}
      {isEmpty ? <DesignsEmpty onCreate={startCreate} /> : null}
      {designs.isSuccess && designs.data.length > 0 ? (
        <>
          <DesignGrid
            designs={designs.data}
            loadingMore={isFetchingNextPage}
            sentinel={sentinel}
            onOpen={open}
            onRename={setRenaming}
            onDelete={setDeleting}
          />
          <Typography variant="footnote" tone="muted" align="center">
            {t("features.studio.list.lifetime")}
          </Typography>
        </>
      ) : null}

      <CreateDesignPanel
        open={creating && isReady}
        onOpenChange={(next) => {
          setCreating(next);
          if (!next) clearStartVideo();
        }}
        startVideo={startVideo}
        pending={create.isPending || creatingVideo || opening}
        onSubmitEmpty={submitEmpty}
        onSubmitVideo={(...made) => void submitVideo(...made)}
      />
      <RenameDesignPanel
        design={renaming}
        onCancel={() => setRenaming(null)}
        onConfirm={(design, title) => {
          setRenaming(null);
          rename.mutate({ uuid: design.uuid, title });
        }}
      />
      <DeleteDesignPanel
        design={deleting}
        onCancel={() => setDeleting(null)}
        onConfirm={(design) => {
          setDeleting(null);
          remove.mutate(design.uuid);
        }}
      />
      <StudioSettingsPanel
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
      />
      <BrandSettingsPanel open={brandOpen} onOpenChange={setBrandOpen} />
    </div>
  );
}
