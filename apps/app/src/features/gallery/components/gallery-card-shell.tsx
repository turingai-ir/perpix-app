import type { CSSProperties, ReactNode, Ref } from "react";
import { Card } from "@perpix/ui/components/card";
import { cn } from "@/shared/lib/utils";

const card =
  "group gap-0 overflow-hidden [contain-intrinsic-size:auto_20rem] [content-visibility:auto] motion-reduce:animate-none hover-capable:hover:shadow-overlay";

export function GalleryCardShell({
  children,
  animated = true,
  delay = 0,
  ref,
  ...props
}: {
  children: ReactNode;
  animated?: boolean;
  delay?: number;
  ref?: Ref<HTMLElement>;
  "data-slot"?: string;
}) {
  const style: CSSProperties | undefined = animated
    ? { animationDelay: `${delay}ms` }
    : undefined;
  return (
    <Card
      render={<article ref={ref} />}
      padding="none"
      style={style}
      className={cn(card, animated && "animate-card-arrival")}
      {...props}
    >
      {children}
    </Card>
  );
}

export const cardBodyClass =
  "flex min-h-16 min-w-0 items-center justify-between gap-group p-inset-sm max-md:flex-wrap max-md:gap-x-1 max-md:gap-y-0 max-md:p-2";
export const cardFactsClass = "px-inset-sm pb-3 max-md:px-2";
