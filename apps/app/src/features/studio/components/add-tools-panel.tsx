import {
  PaintBucketIcon,
  ShapesIcon,
  StoreIcon,
  TagIcon,
  TypeIcon,
  VideoIcon,
} from "@animateicons/react/lucide";

import { ActionTile } from "@perpix/ui/components/action-tile";
import { useAppTranslate } from "@/shared/hooks";
import { useContentGoal } from "../hooks/use-content-goal";
import type { ContentGoal } from "../model/content-goal";
import { ResponsivePanel } from "./responsive-panel";

const ALL_KINDS = {
  brand: { kind: "brand", Icon: StoreIcon, label: "features.studio.brand.tool" },
  video: { kind: "video", Icon: VideoIcon, label: "features.studio.add.video" },
  text: { kind: "text", Icon: TypeIcon, label: "features.studio.add.text" },
  icon: { kind: "icon", Icon: ShapesIcon, label: "features.studio.add.icon" },
  card: { kind: "card", Icon: TagIcon, label: "features.studio.card.tool" },
  background: {
    kind: "background",
    Icon: PaintBucketIcon,
    label: "features.studio.add.background",
  },
} as const;

type ToolKind = keyof typeof ALL_KINDS;

/** Only the ordering changes by goal — every tool remains available in both modes. */
const ORDER_BY_GOAL: Record<ContentGoal, readonly ToolKind[]> = {
  shop: ["brand", "card", "video", "text", "icon", "background"],
  creator: ["video", "text", "icon", "background", "brand", "card"],
};

interface AddToolsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddKind: (kind: string) => void;
}

/** What can be put into the video. */
export function AddToolsPanel({
  open,
  onOpenChange,
  onAddKind,
}: AddToolsPanelProps) {
  const { t } = useAppTranslate();
  const { goal } = useContentGoal();
  const kinds = ORDER_BY_GOAL[goal].map((key) => ALL_KINDS[key]);

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      title={t("features.studio.add.title")}
      closeLabel={t("features.studio.close")}
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {kinds.map(({ kind, Icon, label }) => (
          <ActionTile
            key={kind}
            icon={<Icon aria-hidden />}
            onClick={() => {
              onOpenChange(false);
              onAddKind(kind);
            }}
          >
            {t(label)}
          </ActionTile>
        ))}
      </div>
    </ResponsivePanel>
  );
}
