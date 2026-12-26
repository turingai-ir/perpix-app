import type { FC } from "react";
import { useNavigate } from "react-router";
import { SparklesIcon } from "@animateicons/react/lucide";
import { Chip } from "@perpix/ui/components/chip";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const CHIP_KEYS = {
  IMAGE: [
    "pages.generation.quickPrompts.image.productPhoto",
    "pages.generation.quickPrompts.image.studioPortrait",
    "pages.generation.quickPrompts.image.minimalLogo",
  ],
  VIDEO: [
    "pages.generation.quickPrompts.video.adTeaser",
    "pages.generation.quickPrompts.video.cinematicNature",
    "pages.generation.quickPrompts.video.animation3d",
  ],
} as const;

interface QuickPromptChipsProps {
  media: "IMAGE" | "VIDEO";
  onPickPrompt?: (prompt: string) => void;
}

export const QuickPromptChips: FC<QuickPromptChipsProps> = ({
  media,
  onPickPrompt,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const navigate = useNavigate();
  const basePath =
    media === "IMAGE"
      ? APP_ROUTES_KEY.generation.image.path
      : APP_ROUTES_KEY.generation.video.path;

  return (
    <div className="pointer-events-auto flex w-full max-w-full snap-x flex-nowrap items-center justify-start gap-2 overflow-x-auto overscroll-x-contain px-1 pt-1 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0">
      {CHIP_KEYS[media].map((key) => {
        const label = t(`${key}.label`);
        const prompt = t(`${key}.prompt`);
        return (
          <Chip
            key={key}
            type="button"
            size="sm"
            shape="pill"
            variant="flat"
            icon={<SparklesIcon className="size-3 text-primary" aria-hidden />}
            onClick={() => {
              if (onPickPrompt) {
                onPickPrompt(prompt);
                return;
              }
              void navigate(
                `${basePath}?prompt=${encodeURIComponent(prompt)}`,
                { replace: true },
              );
            }}
            className="min-h-touch shrink-0 snap-start hover-capable:hover:border-primary/40 hover-capable:hover:bg-primary/10"
          >
            {label}
          </Chip>
        );
      })}
    </div>
  );
};
