import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router";
import {
  HouseIcon,
  PlusIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { Link } from "@perpix/ui/components/link";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY, studioDesignPath } from "@/app/router/routes";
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
import { StudioScreen } from "./studio-screen";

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

  return (
    <StudioScreen
      title={t("features.studio.list.title")}
      leading={
        <Link
          href={APP_ROUTES_KEY.app.path}
          render={<RouterLink to={APP_ROUTES_KEY.app.path} />}
          variant="muted"
          aria-label={t("features.studio.list.home")}
          className="shrink-0 gap-1 pe-2"
        >
          <HouseIcon className="size-4" aria-hidden />
        </Link>
      }
      action={
        <Button
          variant="tinted"
          shape="pill"
          size="sm"
          className="max-md:hidden"
          onClick={startCreate}
        >
          <PlusIcon aria-hidden />
          {label}
        </Button>
      }
      footer={
        <Button
          variant="tinted"
          shape="pill"
          className="w-full md:hidden"
          onClick={startCreate}
        >
          <PlusIcon aria-hidden />
          {label}
        </Button>
      }
    >
      {designs.isPending ? <DesignGridSkeleton /> : null}
      {designs.isError ? (
        <DesignsError onRetry={() => void designs.refetch()} />
      ) : null}
      {designs.isSuccess && designs.data.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-block text-center">
          <div className="flex size-16 items-center justify-center rounded-full glass text-primary">
            <VideoCameraIcon className="size-8" aria-hidden />
          </div>
          <Typography
            variant="subhead"
            tone="muted"
            align="center"
            className="max-w-72 text-balance"
          >
            {t("features.studio.list.empty")}
          </Typography>
          <Button variant="tinted" shape="pill" onClick={startCreate}>
            <PlusIcon aria-hidden />
            {t("features.studio.list.emptyCta")}
          </Button>
        </div>
      ) : null}
      {designs.isSuccess && designs.data.length > 0 ? (
        <DesignGrid
          designs={designs.data}
          loadingMore={isFetchingNextPage}
          sentinel={sentinel}
          onOpen={open}
          onDelete={setDeleting}
        />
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
    </StudioScreen>
  );
}
