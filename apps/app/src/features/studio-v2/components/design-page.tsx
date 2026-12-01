import { Link as RouterLink, useParams } from "react-router";
import { ArrowRightIcon } from "@phosphor-icons/react";

import { Card } from "@perpix/ui/components/card";
import { Link } from "@perpix/ui/components/link";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { useDesign } from "../hooks/use-designs";
import { designErrorKey, isMissing } from "../model/design-error";
import { formatSize } from "../model/design-sizes";
import { DesignsError } from "./designs-error";
import { SizeThumb } from "./size-thumb";
import { StudioV2Screen } from "./studio-v2-screen";

/** One design. The canvas editor comes next; for now it shows what was made. */
export function DesignPage() {
  const { t } = useAppTranslate();
  const { designUuid = "" } = useParams();
  const design = useDesign(designUuid);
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

  return (
    <StudioV2Screen title={title} action={back}>
      {design.isPending ? (
        <Skeleton
          variant="card"
          className="aspect-4/3 w-full rounded-card"
          data-testid="design-loading"
        />
      ) : null}
      {design.isError ? (
        <DesignsError
          message={errorKey ? t(errorKey) : undefined}
          onRetry={
            isMissing(design.error) ? undefined : () => void design.refetch()
          }
        />
      ) : null}
      {design.isSuccess ? (
        <Card className="aspect-4/3 w-full items-center justify-center">
          <SizeThumb
            width={design.data.width}
            height={design.data.height}
            className="size-32"
          />
          <Typography variant="subhead" tone="muted" numeric>
            {formatSize(design.data.width, design.data.height)}
          </Typography>
          <Typography variant="footnote" tone="muted" align="center">
            {t("features.studioV2.design.editorSoon")}
          </Typography>
        </Card>
      ) : null}
    </StudioV2Screen>
  );
}
