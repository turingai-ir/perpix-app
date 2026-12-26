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
import { ResponsivePanel } from "./responsive-panel";

const KINDS = [
  { kind: "brand", Icon: StoreIcon, label: "features.studio.brand.tool" },
  { kind: "video", Icon: VideoIcon, label: "features.studio.add.video" },
  { kind: "text", Icon: TypeIcon, label: "features.studio.add.text" },
  { kind: "icon", Icon: ShapesIcon, label: "features.studio.add.icon" },
  { kind: "card", Icon: TagIcon, label: "features.studio.card.tool" },
  {
    kind: "background",
    Icon: PaintBucketIcon,
    label: "features.studio.add.background",
  },
] as const;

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

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      title={t("features.studio.add.title")}
      closeLabel={t("features.studio.close")}
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {KINDS.map(({ kind, Icon, label }) => (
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
