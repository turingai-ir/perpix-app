import type { FC } from "react";

import { Skeleton, SkeletonText } from "@perpix/ui/components/skeleton";
import { cn } from "@perpix/ui/lib/utils";

export type LoadingSectionVariant =
  | "section"
  | "page"
  | "studio"
  | "gallery"
  | "profile"
  | "list"
  | "dialog";

interface LoadingSectionProps {
  variant?: LoadingSectionVariant;
  className?: string;
}

/**
 * Shape-first placeholder for a section, dialog, or lazy route that is still loading.
 * Matches the layout of what replaces it so transitions feel instant and never shift.
 */
const LoadingSection: FC<LoadingSectionProps> = ({
  variant = "section",
  className,
}) => {
  if (variant === "page") {
    return (
      <div
        role="status"
        aria-busy="true"
        data-loading-section
        className={cn(
          "mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4 sm:gap-5 sm:px-5 sm:py-6",
          className,
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-6 w-40 rounded-full" />
            <Skeleton className="h-4 w-56 rounded-full" />
          </div>
          <Skeleton className="h-9 w-24 rounded-full" />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-18 rounded-panel" />
          <Skeleton className="h-18 rounded-panel" />
          <Skeleton className="h-18 rounded-panel" />
        </div>
        <Skeleton className="h-10 w-full rounded-full" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-32 rounded-card" />
          <Skeleton className="h-32 rounded-card" />
          <Skeleton className="hidden h-32 rounded-card lg:block" />
        </div>
      </div>
    );
  }

  if (variant === "studio") {
    return (
      <div
        role="status"
        aria-busy="true"
        data-loading-section
        className={cn(
          "mx-auto flex h-full min-h-[65dvh] w-full max-w-5xl flex-col gap-4 px-3 py-4 sm:px-5 sm:py-6",
          className,
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-9 w-36 rounded-full" />
          <div className="flex items-center gap-2">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="h-9 w-24 rounded-full" />
          </div>
        </div>
        <Skeleton className="min-h-64 w-full flex-1 rounded-panel" />
        <Skeleton className="h-20 w-full rounded-panel" />
      </div>
    );
  }

  if (variant === "gallery") {
    return (
      <div
        role="status"
        aria-busy="true"
        data-loading-section
        className={cn(
          "mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4 sm:px-5 sm:py-6",
          className,
        )}
      >
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-20 rounded-full" />
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="h-9 w-20 rounded-full" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton
              key={index}
              className="aspect-square w-full rounded-card"
            />
          ))}
        </div>
      </div>
    );
  }

  if (variant === "profile") {
    return (
      <div
        role="status"
        aria-busy="true"
        data-loading-section
        className={cn(
          "mx-auto flex w-full max-w-4xl flex-col gap-4 px-3 py-4 sm:px-5 sm:py-6",
          className,
        )}
      >
        <Skeleton className="h-8 w-40 rounded-full" />
        <Skeleton className="h-28 w-full rounded-card" />
        <Skeleton className="h-36 w-full rounded-card" />
        <Skeleton className="h-28 w-full rounded-card" />
      </div>
    );
  }

  if (variant === "list") {
    return (
      <div
        role="status"
        aria-busy="true"
        data-loading-section
        className={cn("flex w-full flex-col gap-2.5 py-1", className)}
      >
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-3 rounded-card border border-foreground/8 bg-foreground/[0.03] p-2.5"
          >
            <Skeleton className="size-10 shrink-0 rounded-control" />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Skeleton className="h-3.5 w-3/5 rounded-full" />
              <Skeleton className="h-3 w-2/5 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === "dialog") {
    return (
      <div
        role="status"
        aria-busy="true"
        data-loading-section
        className={cn("flex w-full flex-col gap-3.5 py-2", className)}
      >
        <Skeleton className="h-5 w-1/2 rounded-full" />
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Skeleton className="h-24 w-full rounded-card" />
          <Skeleton className="h-24 w-full rounded-card" />
        </div>
        <Skeleton className="h-10 w-full rounded-full" />
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-busy="true"
      data-loading-section
      className={cn("flex w-full flex-col gap-3 py-2", className)}
    >
      <Skeleton className="h-5 w-2/5 rounded-full" />
      <Skeleton className="h-16 w-full rounded-card" />
      <SkeletonText lines={2} />
    </div>
  );
};

export default LoadingSection;
