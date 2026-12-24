import type { Ref } from "react";

import { Skeleton } from "@perpix/ui/components/skeleton";
import type { DesignSummary } from "../model/design";
import { useDesignThumbnails } from "../hooks/use-design-thumbnails";
import { DesignCard } from "./design-card";

const GRID =
  "grid grid-cols-1 gap-group md:grid-cols-3 md:gap-block xl:grid-cols-4";

interface DesignGridProps {
  designs: DesignSummary[];
  loadingMore: boolean;
  sentinel: Ref<HTMLDivElement>;
  onOpen: (design: DesignSummary) => void;
  onRename: (design: DesignSummary) => void;
  onDelete: (design: DesignSummary) => void;
}

export function DesignGrid({
  designs,
  loadingMore,
  sentinel,
  onOpen,
  onRename,
  onDelete,
}: DesignGridProps) {
  const thumbnails = useDesignThumbnails(designs.map((design) => design.uuid));
  return (
    <>
      <ul className={GRID}>
        {designs.map((design) => (
          <DesignCard
            key={design.uuid}
            design={design}
            thumbnail={thumbnails.get(design.uuid)}
            onOpen={onOpen}
            onRename={onRename}
            onDelete={onDelete}
          />
        ))}
      </ul>
      {loadingMore ? <SkeletonCards count={2} className="mt-block" /> : null}
      <div ref={sentinel} className="h-10" />
    </>
  );
}

function SkeletonCards({
  count,
  className,
}: {
  count: number;
  className?: string;
}) {
  return (
    <ul
      className={`${GRID} ${className ?? ""}`}
      aria-hidden
      data-testid="designs-loading"
    >
      {Array.from({ length: count }, (_, index) => (
        <li
          key={index}
          className="flex items-center gap-block rounded-card glass-flat p-inset-sm md:flex-col md:items-stretch md:gap-group"
        >
          <Skeleton
            variant="subtle"
            className="size-16 shrink-0 rounded-control md:aspect-4/3 md:size-auto"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-group md:w-full">
            <Skeleton variant="subtle" className="h-4 w-2/3 rounded-control" />
            <Skeleton variant="subtle" className="h-3 w-1/3 rounded-control" />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** The grid's shape while the first page loads, so nothing shifts when it arrives. */
export function DesignGridSkeleton() {
  return <SkeletonCards count={6} />;
}
