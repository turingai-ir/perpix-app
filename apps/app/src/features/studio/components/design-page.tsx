import type { ReactNode } from "react";
import { Link as RouterLink, useLocation, useParams } from "react-router";
import { ArrowRightIcon } from "@animateicons/react/lucide";

import { Link } from "@perpix/ui/components/link";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { useObjectResources } from "../hooks/use-object-resources";
import { useDesignDraft } from "../hooks/use-design-draft";
import { useDesign } from "../hooks/use-designs";
import { designErrorKey, isMissing } from "../model/design-error";
import { isSupportedVersion } from "../model/document";
import { DesignsError } from "./designs-error";
import { DesignEditor } from "./design-editor";
import { StudioScreen } from "./studio-screen";

/** One design: loading and failure states here, the editor once it is loaded. */
export function DesignPage() {
  const { t } = useAppTranslate();
  const { designUuid = "" } = useParams();
  const location = useLocation();
  const initialSelectedId = (
    location.state as { selectObjectId?: string } | null
  )?.selectObjectId;
  const design = useDesign(designUuid);
  const resources = useObjectResources();
  const draft = useDesignDraft(design.data);
  const errorKey = design.isError ? designErrorKey(design.error) : null;

  let title: ReactNode = <Skeleton className="h-5 w-40 rounded-control" />;
  if (design.isSuccess) title = design.data.title;
  else if (design.isError) title = t("features.studio.design.errorTitle");

  const back = (
    <Link
      href={APP_ROUTES_KEY.studio.path}
      render={<RouterLink to={APP_ROUTES_KEY.studio.path} />}
      variant="muted"
      aria-label={t("features.studio.back")}
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground/[0.06] text-foreground/85 ring-1 ring-foreground/[0.08] transition-colors hover:bg-foreground/12 hover:text-foreground active:bg-foreground/16 pointer-coarse:size-touch"
    >
      <ArrowRightIcon className="size-4 ltr:rotate-180" aria-hidden />
    </Link>
  );

  // A design made by a newer editor is not opened: saving it from this one would drop what this one does not know.
  const tooNew =
    design.isSuccess && !isSupportedVersion(design.data.schema_version);

  // Loaded, the editor takes over the whole screen, bars included.
  if (design.isSuccess && resources.isSuccess && !draft.isPending && !tooNew) {
    return (
      <DesignEditor
        key={design.data.uuid}
        design={design.data}
        back={back}
        restored={draft.data ?? undefined}
        initialSelectedId={initialSelectedId}
      />
    );
  }

  return (
    <StudioScreen title={title} leading={back}>
      {design.isPending ||
      (design.isSuccess &&
        !tooNew &&
        (resources.isPending || draft.isPending)) ? (
        <Skeleton
          variant="card"
          className="aspect-4/3 w-full rounded-card"
          data-testid="design-loading"
        />
      ) : null}
      {tooNew ? (
        <DesignsError message={t("features.studio.design.newerVersion")} />
      ) : null}
      {design.isSuccess && !tooNew && resources.isError ? (
        <DesignsError onRetry={() => void resources.refetch()} />
      ) : null}
      {design.isError ? (
        <DesignsError
          message={errorKey ? t(errorKey) : undefined}
          onRetry={
            isMissing(design.error) ? undefined : () => void design.refetch()
          }
        />
      ) : null}
    </StudioScreen>
  );
}
