import { isStoreBuild } from "@/shared/lib/app-store";
import { useState, type FC, type FormEvent } from "react";
import { Link as RouterLink, useNavigate } from "react-router";
import {
  ArrowUpLeftIcon,
  CoinsIcon,
  CrownIcon,
  ImageIcon,
  SparklesIcon,
  UploadIcon,
  VideoIcon,
  WandSparklesIcon,
} from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Input } from "@perpix/ui/components/input";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { usePricingFeature } from "@/features/pricing";
import type {
  SchemaGetWalletResponse,
  SchemaUserSubscriptionResponse,
} from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatTokenAmount } from "@/shared/utils";

interface DashboardWorkspacesProps {
  wallet?: SchemaGetWalletResponse;
  captionSubscription?: SchemaUserSubscriptionResponse;
  isWalletLoading: boolean;
  isSubscriptionLoading: boolean;
}

export const DashboardWorkspaces: FC<DashboardWorkspacesProps> = ({
  wallet,
  captionSubscription,
  isWalletLoading,
  isSubscriptionLoading,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { openPricingFeature } = usePricingFeature();
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");

  const hasCaptionPlan = Boolean(
    captionSubscription && !captionSubscription.plan.is_default,
  );
  const balance = formatTokenAmount(wallet?.balance_usdmicro ?? 0);

  const goToCreate = (media: "image" | "video") => {
    const basePath =
      media === "image"
        ? APP_ROUTES_KEY.generation.image.path
        : APP_ROUTES_KEY.generation.video.path;
    const trimmed = prompt.trim();
    const target = trimmed
      ? `${basePath}?prompt=${encodeURIComponent(trimmed)}`
      : basePath;
    void navigate(target, { viewTransition: true });
  };

  const handlePromptSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    goToCreate("image");
  };

  return (
    <section
      aria-label={t("pages.root.dashboard.workspaces.ariaLabel")}
      className="grid grid-cols-1 gap-4 md:grid-cols-2"
    >
      {/* Workspace 1: Studio / Subtitles */}
      <Card
        variant="flat"
        className="flex h-full flex-col justify-between gap-5 border-border p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <span
              aria-hidden
              className="grid size-12 shrink-0 place-items-center rounded-card border border-primary/20 bg-primary/10 text-primary"
            >
              <WandSparklesIcon className="size-6" />
            </span>

            {isSubscriptionLoading ? (
              <Skeleton className="h-6 w-20 rounded-full" />
            ) : hasCaptionPlan ? (
              <Badge variant="tinted" size="sm" className="gap-1">
                <CrownIcon className="size-3" aria-hidden />
                {captionSubscription?.plan.display_name ||
                  t("pages.root.dashboard.workspaces.studio.planActive")}
              </Badge>
            ) : (
              !isStoreBuild() && (
                <Button
                  type="button"
                  variant="subtle"
                  size="xs"
                  shape="pill"
                  onClick={() => openPricingFeature({ kind: "caption" })}
                  className="gap-1"
                >
                  {t("pages.root.dashboard.workspaces.studio.planCta")}
                  <ArrowUpLeftIcon
                    className="size-3 ltr:rotate-90 rtl:rotate-0"
                    aria-hidden
                  />
                </Button>
              )
            )}
          </div>

          <div className="space-y-1">
            <Typography variant="title-2" render={<h2 />}>
              {t("pages.root.dashboard.workspaces.studio.title")}
            </Typography>
            <Typography variant="subhead" tone="muted">
              {t("pages.root.dashboard.workspaces.studio.description")}
            </Typography>
          </div>
        </div>

        <Button
          variant="tinted"
          size="lg"
          nativeButton={false}
          render={
            <RouterLink
              to={APP_ROUTES_KEY.studio.path}
              prefetch="intent"
              viewTransition
            />
          }
          className="w-full gap-2"
        >
          <UploadIcon className="size-4" aria-hidden />
          {t("pages.root.dashboard.workspaces.studio.cta")}
        </Button>
      </Card>

      {/* Workspace 2: Image & Video Generation */}
      <Card
        variant="flat"
        className="flex h-full flex-col justify-between gap-5 border-border p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <span
              aria-hidden
              className="grid size-12 shrink-0 place-items-center rounded-card border border-(--image-accent)/20 bg-(--image-accent-soft) text-(--image-accent)"
            >
              <SparklesIcon className="size-6" />
            </span>

            <Button
              variant="subtle"
              size="xs"
              shape="pill"
              nativeButton={false}
              render={
                <RouterLink
                  to={APP_ROUTES_KEY.profile.walletTransactions.path}
                  prefetch="intent"
                  viewTransition
                />
              }
              className="shrink-0 gap-2"
            >
              <CoinsIcon className="size-4 text-primary" aria-hidden />
              {isWalletLoading ? (
                <Skeleton className="h-4 w-12 rounded-full" />
              ) : (
                <Typography
                  render={<span />}
                  variant="caption"
                  weight="semibold"
                  numeric
                >
                  {t("pages.root.dashboard.tokenPill", { balance })}
                </Typography>
              )}
            </Button>
          </div>

          <div className="space-y-1">
            <Typography variant="title-2" render={<h2 />}>
              {t("pages.root.dashboard.workspaces.create.title")}
            </Typography>
            <Typography variant="subhead" tone="muted">
              {t("pages.root.dashboard.workspaces.create.description")}
            </Typography>
          </div>
        </div>

        <form onSubmit={handlePromptSubmit} className="flex flex-col gap-3">
          <Input
            type="text"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            aria-label={t("pages.root.dashboard.workspaces.create.promptLabel")}
            placeholder={t(
              "pages.root.dashboard.workspaces.create.promptPlaceholder",
            )}
            enterKeyHint="go"
            clearable
            onClear={() => setPrompt("")}
          />
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="submit"
              variant="tinted"
              size="lg"
              className="w-full gap-2"
            >
              <ImageIcon className="size-4" aria-hidden />
              {t("pages.root.dashboard.workspaces.create.imageCta")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => goToCreate("video")}
              className="w-full gap-2"
            >
              <VideoIcon className="size-4" aria-hidden />
              {t("pages.root.dashboard.workspaces.create.videoCta")}
            </Button>
          </div>
        </form>
      </Card>
    </section>
  );
};
