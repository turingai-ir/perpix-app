import {
  ChevronLeftIcon,
  ClockIcon,
  ImageIcon,
  VideoIcon,
} from "@animateicons/react/lucide";
import { NavLink } from "react-router";
import { IconWell } from "@perpix/ui/components/icon-well";
import { HUE_CLASS } from "@perpix/ui/lib/hue";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import {
  AiRegistryModelSupportedTypesEnumMap,
  type SchemaAiTaskResponse,
} from "@/shared/api";
import { APP_I18_KEYS } from "@/shared/i18n";
import { AREA_HUES } from "@/shared/lib/area-hues";

const historyDate = new Intl.DateTimeFormat("fa-IR", {
  day: "numeric",
  month: "short",
});

type HistoryItemProps = {
  item: Pick<SchemaAiTaskResponse, "uuid" | "task_type" | "updated_at">;
  message?: string | null;
};

export default function HistoryItem({ item, message }: HistoryItemProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const isVideo = item.task_type === AiRegistryModelSupportedTypesEnumMap.VIDEO;
  const ItemIcon = isVideo ? VideoIcon : ImageIcon;
  const hue = isVideo ? AREA_HUES.video : AREA_HUES.image;
  const historyPath = isVideo
    ? APP_ROUTES_KEY.generation.video.history.path
    : APP_ROUTES_KEY.generation.image.history.path;
  const title =
    message?.trim().substring(0, 50) ||
    t("pages.app.layout.sidebar.history.emptyTitle");
  return (
    <li className="translate-y-0 opacity-100 transition-[opacity,transform] duration-200 ease-out-quint group-data-[entry-motion=false]/list:transition-none nth-[5n+2]:delay-30 nth-[5n+3]:delay-60 nth-[5n+4]:delay-100 nth-[5n+5]:delay-[120ms] motion-reduce:transition-opacity motion-reduce:delay-0 starting:translate-y-1.5 starting:opacity-0 motion-reduce:starting:translate-y-0">
      <NavLink
        to={historyPath.replace(":chatId", item.uuid)}
        prefetch="intent"
        {...iconAnimationProps()}
        className={cn(HUE_CLASS[hue], "group/item relative flex min-h-14 min-w-0 pressable items-center gap-3 overflow-hidden rounded-control border border-transparent p-2 text-foreground focus-ring aria-[current=page]:border-(--hue-edge) aria-[current=page]:bg-(--hue-soft) hover-capable:hover:bg-foreground/6")}
        data-sidebar-history-item
      >
        <IconWell size="sm" hue={hue}>
          <ItemIcon />
        </IconWell>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-footnote leading-relaxed font-semibold">
            {title}
          </span>
          <span className="mt-px flex items-center gap-1 text-footnote text-muted-foreground tabular-nums">
            <ClockIcon aria-hidden="true" className="size-3 flex-none" />
            <time dateTime={item.updated_at}>
              {historyDate.format(new Date(item.updated_at))}
            </time>
          </span>
        </span>
        <ChevronLeftIcon
          className="size-4 flex-none text-muted-foreground transition-transform duration-150 ease-out-quint group-hover/item:-translate-x-0.5 group-hover/item:text-primary motion-reduce:transition-none"
          aria-hidden="true"
        />
      </NavLink>
    </li>
  );
}
