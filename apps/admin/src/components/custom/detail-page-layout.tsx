import * as React from "react";
import { Link } from "react-router";
import {
  ArrowRightIcon,
  CircleAlertIcon,
  RefreshCwIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { EmptyState } from "@perpix/ui/components/empty-state";
import { PageHeader } from "@perpix/ui/components/page-header";
import type { Hue } from "@perpix/ui/lib/hue";
import { useAppTranslate } from "@/hooks";
import { cn } from "@/lib/utils";
import { LoadingSection } from "./loading-section";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface DetailPageLayoutProps {
  breadcrumbs: BreadcrumbItem[];
  backHref?: string;
  backLabel?: string;
  title: React.ReactNode;
  icon?: React.ReactNode;
  /** The part of the panel this belongs to. */
  hue?: Hue;
  subtitle?: React.ReactNode;
  badges?: React.ReactNode;
  actions?: React.ReactNode;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  children?: React.ReactNode;
  className?: string;
}

export function DetailPageLayout({
  breadcrumbs,
  backHref,
  backLabel,
  title,
  icon,
  hue,
  subtitle,
  badges,
  actions,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  children,
  className,
}: DetailPageLayoutProps) {
  const { t } = useAppTranslate();

  const renderContent = () => {
    if (isLoading) return <LoadingSection />;
    if (isError)
      return (
        <Card>
          <EmptyState
            role="alert"
            icon={<CircleAlertIcon />}
            tone="destructive"
            title={
              errorMessage ||
              t("common.error", { defaultValue: "خطا در بارگذاری اطلاعات" })
            }
            action={
              onRetry ? (
                <Button variant="outline" onClick={onRetry}>
                  <RefreshCwIcon aria-hidden="true" />
                  {t("common.retry", { defaultValue: "تلاش دوباره" })}
                </Button>
              ) : undefined
            }
          />
        </Card>
      );
    return children;
  };

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-7xl flex-col gap-section px-4 py-5 sm:px-6 lg:px-8",
        className,
      )}
    >
      <div className="flex flex-col gap-group">
        <div className="flex flex-wrap items-center justify-between gap-group">
          <nav
            aria-label="مسیر صفحه"
            className="flex min-w-0 flex-wrap items-center gap-group text-footnote text-muted-foreground"
          >
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.label}>
                {idx > 0 ? <span aria-hidden="true">/</span> : null}
                {crumb.href ? (
                  <Link
                    to={crumb.href}
                    className="rounded-control focus-ring hover-capable:hover:text-foreground"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-foreground">
                    {crumb.label}
                  </span>
                )}
              </React.Fragment>
            ))}
          </nav>
          {backHref ? (
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link to={backHref} />}
            >
              <ArrowRightIcon aria-hidden="true" />
              {backLabel || t("common.back", { defaultValue: "بازگشت" })}
            </Button>
          ) : null}
        </div>
        <PageHeader
          title={title}
          icon={icon}
          hue={hue}
          description={
            subtitle || badges ? (
              <span className="flex flex-wrap items-center gap-group">
                {badges}
                {subtitle ? (
                  <span className="min-w-0 font-mono text-footnote break-all">
                    {subtitle}
                  </span>
                ) : null}
              </span>
            ) : undefined
          }
          actions={actions}
        />
      </div>
      {renderContent()}
    </div>
  );
}
