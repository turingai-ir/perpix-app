import type { FC, ReactNode } from "react";

import { EmptyState } from "@perpix/ui/components/empty-state";
import { AREA_HUES } from "@/shared/lib/area-hues";

export const GalleryState: FC<{
  description: string;
  icon: ReactNode;
  title: string;
}> = (props) => (
  <EmptyState className="min-h-80" hue={AREA_HUES.gallery} {...props} />
);
