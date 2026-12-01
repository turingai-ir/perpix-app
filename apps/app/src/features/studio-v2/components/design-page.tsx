import { Link as RouterLink, useParams } from "react-router";
import { ArrowRightIcon } from "@phosphor-icons/react";

import { Link } from "@perpix/ui/components/link";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { useIconCatalog } from "../hooks/use-icon-catalog";
import { useDesign } from "../hooks/use-designs";
import { designErrorKey, isMissing } from "../model/design-error";
import { DesignsError } from "./designs-error";
import { DesignEditor } from "./design-editor";
import { StudioV2Screen } from "./studio-v2-screen";

/** One design: loading and failure states here, the editor once it is loaded. */
export function DesignPage() {
  const { t } = useAppTranslate();
  const { designUuid = "" } = useParams();
  const design = useDesign(designUuid);
  const catalog = useIconCatalog();
  const errorKey = design.isError ? designErrorKey(design.error) : null;

  const title = design.isSuccess ? (
    design.data.title
  ) : design.isError ? (
    t("features.studioV2.design.errorTitle")
  ) : (
    <Skeleton className="h-5 w-40 rounded-control" />
  );

  const back = (
    <Link
      href={APP_ROUTES_KEY.studioV2.path}
      render={<RouterLink to={APP_ROUTES_KEY.studioV2.path} />}
      variant="muted"
      aria-label={t("features.studioV2.back")}
      className="shrink-0 gap-1 pe-2"
    >
      <ArrowRightIcon className="size-4 ltr:rotate-180" aria-hidden />
      <span className="max-sm:sr-only">{t("features.studioV2.back")}</span>
    </Link>
  );

  // Loaded, the editor takes over the whole screen, bars included.
  if (design.isSuccess && catalog.isSuccess) {
    return (
      <DesignEditor
        key={design.data.uuid}
        design={design.data}
        back={back}
        catalog={catalog.data}
      />
    );
  }

  return (
    <StudioV2Screen title={title} action={back}>
      {design.isPending || (design.isSuccess && catalog.isPending) ? (
        <Skeleton
          variant="card"
          className="aspect-4/3 w-full rounded-card"
          data-testid="design-loading"
        />
      ) : null}
      {design.isSuccess && catalog.isError ? (
        <DesignsError onRetry={() => void catalog.refetch()} />
      ) : null}
      {design.isError ? (
        <DesignsError
          message={errorKey ? t(errorKey) : undefined}
          onRetry={
            isMissing(design.error) ? undefined : () => void design.refetch()
          }
        />
      ) : null}
    </StudioV2Screen>
  );
}
