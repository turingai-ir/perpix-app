import { ChevronRightIcon } from "@animateicons/react/lucide";

import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { formatCount } from "@/shared/utils/persian-format";

interface DictionaryEntryRowProps {
  termCount: number;
  disabled?: boolean;
  onOpen: () => void;
}

/**
 * A row of a grouped list that opens the user's dictionary, with how many terms it holds, so it is found before a
 * subtitle is made and not only after the words are edited.
 */
export function DictionaryEntryRow({
  termCount,
  disabled,
  onOpen,
}: DictionaryEntryRowProps) {
  const { t } = useAppTranslate();

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onOpen}
      {...iconAnimationProps(disabled)}
      className="duration-press flex w-full cursor-pointer items-center gap-group p-inset text-start transition-colors hover:bg-foreground/6 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-default disabled:opacity-50"
    >
      <span className="min-w-0 flex-1">
        <Typography
          render={<span />}
          variant="subhead"
          weight="medium"
          className="block"
        >
          {t("features.studio.caption.dictionary.open")}
        </Typography>
        <Typography
          render={<span />}
          variant="footnote"
          tone="muted"
          className="block"
        >
          {t("features.studio.caption.dictionary.autoHint")}
        </Typography>
      </span>
      <Typography
        render={<span />}
        variant="footnote"
        tone="primary"
        className="shrink-0"
      >
        {termCount > 0
          ? t("features.studio.caption.dictionary.count", {
              count: formatCount(termCount),
            })
          : t("features.studio.caption.dictionary.addFirst")}
      </Typography>
      <ChevronRightIcon
        className="size-4 shrink-0 text-muted-foreground rtl:-scale-x-100"
        aria-hidden
      />
    </button>
  );
}
