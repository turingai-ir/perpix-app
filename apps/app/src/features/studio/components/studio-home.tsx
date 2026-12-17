import { useState } from "react";
import { useNavigate } from "react-router";
import { SparklesIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { studioDesignPath } from "@/app/router/routes";
import { useAppTranslate, useInfiniteScroll } from "@/shared/hooks";
import {
  useCreateVideoDesign,
  type PickedCreateVideo,
} from "../hooks/use-create-video-design";
import { useDesignActions } from "../hooks/use-design-actions";
import { useStorageSweep } from "../hooks/use-storage-sweep";
import { useDesigns } from "../hooks/use-designs";
import type { DesignSummary, NewDesign } from "../model/design";
import { CreateDesignPanel } from "./create-design-panel";
import { DeleteDesignPanel } from "./delete-design-panel";
import { DesignGrid, DesignGridSkeleton } from "./design-grid";
import { DesignsError } from "./designs-error";
import { StudioAiHero, StudioAiSpotlight } from "./studio-ai-hero";

/** Studio v2's home: the user's designs, newest change first. */
export function StudioHome() {
  const { t } = useAppTranslate();
  const navigate = useNavigate();
  const designs = useDesigns();
  const { create, remove } = useDesignActions();
  const { createFromVideo, isPending: creatingVideo } = useCreateVideoDesign();
  const [creating, setCreating] = useState(false);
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

  const open = (design: { uuid: string }) =>
    navigate(studioDesignPath(design.uuid));
  const submitEmpty = (design: NewDesign) =>
    create.mutate(design, {
      onSuccess: (made) => {
        setCreating(false);
        open(made);
      },
    });
  const submitVideo = async (title: string, video: PickedCreateVideo) => {
    const made = await createFromVideo(title, video);
    if (!made) return;
    setCreating(false);
    navigate(studioDesignPath(made.design.uuid), {
      state: { selectObjectId: made.videoId },
    });
  };
  const startCreate = () => setCreating(true);
  const label = t("features.studio.list.create");

  const isEmpty = designs.isSuccess && designs.data.length === 0;
  const ctaVariant = isEmpty ? "tinted" : "brand";

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 pt-[max(env(safe-area-inset-top),0.75rem)] pb-8 sm:gap-5 sm:px-5 sm:py-6">
      <div className="flex items-center justify-between gap-3">
        <Typography variant="title-2" render={<h1 />}>
          {t("features.studio.list.title")}
        </Typography>
        <Button
          variant={ctaVariant}
          shape="pill"
          size="sm"
          onClick={startCreate}
        >
          <SparklesIcon aria-hidden />
          {label}
        </Button>
      </div>
      {designs.isPending ? <DesignGridSkeleton /> : null}
      {designs.isError ? (
        <DesignsError onRetry={() => void designs.refetch()} />
      ) : null}
      {designs.isSuccess && designs.data.length === 0 ? (
        <StudioAiHero onCreate={startCreate} />
      ) : null}
      {designs.isSuccess && designs.data.length > 0 ? (
        <>
          <StudioAiSpotlight />
          <DesignGrid
            designs={designs.data}
            loadingMore={isFetchingNextPage}
            sentinel={sentinel}
            onOpen={open}
            onDelete={setDeleting}
          />
        </>
      ) : null}

      <CreateDesignPanel
        open={creating}
        onOpenChange={setCreating}
        pending={create.isPending || creatingVideo}
        onSubmitEmpty={submitEmpty}
        onSubmitVideo={(title, video) => void submitVideo(title, video)}
      />
      <DeleteDesignPanel
        design={deleting}
        onCancel={() => setDeleting(null)}
        onConfirm={(design) => {
          setDeleting(null);
          remove.mutate(design.uuid);
        }}
      />
    </div>
  );
}
