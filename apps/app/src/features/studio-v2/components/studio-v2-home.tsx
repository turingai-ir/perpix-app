import { useState } from "react";
import { useNavigate } from "react-router";
import { PlusIcon, SquaresFourIcon } from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { studioV2DesignPath } from "@/app/router/routes";
import { useAppTranslate, useInfiniteScroll } from "@/shared/hooks";
import { useDesignActions } from "../hooks/use-design-actions";
import { useStorageSweep } from "../hooks/use-storage-sweep";
import { useDesigns } from "../hooks/use-designs";
import type { DesignSummary, NewDesign } from "../model/design";
import { CreateDesignPanel } from "./create-design-panel";
import { DeleteDesignPanel } from "./delete-design-panel";
import { DesignGrid, DesignGridSkeleton } from "./design-grid";
import { DesignsError } from "./designs-error";
import { StudioV2Screen } from "./studio-v2-screen";

/** Studio v2's home: the user's designs, newest change first. */
export function StudioV2Home() {
  const { t } = useAppTranslate();
  const navigate = useNavigate();
  const designs = useDesigns();
  const { create, remove } = useDesignActions();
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
    navigate(studioV2DesignPath(design.uuid));
  const submit = (design: NewDesign) =>
    create.mutate(design, {
      onSuccess: (made) => {
        setCreating(false);
        open(made);
      },
    });
  const startCreate = () => setCreating(true);
  const label = t("features.studioV2.list.create");

  return (
    <StudioV2Screen
      title={t("features.studioV2.list.title")}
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
          <SquaresFourIcon
            className="size-12 text-muted-foreground"
            aria-hidden
          />
          <Typography
            variant="subhead"
            tone="muted"
            align="center"
            className="max-w-64 text-balance"
          >
            {t("features.studioV2.list.empty")}
          </Typography>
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
        pending={create.isPending}
        onSubmit={submit}
      />
      <DeleteDesignPanel
        design={deleting}
        onCancel={() => setDeleting(null)}
        onConfirm={(design) => {
          setDeleting(null);
          remove.mutate(design.uuid);
        }}
      />
    </StudioV2Screen>
  );
}
