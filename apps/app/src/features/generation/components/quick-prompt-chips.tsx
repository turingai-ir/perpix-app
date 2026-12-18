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

export const QuickPromptChips: FC<{ media: "IMAGE" | "VIDEO" }> = ({
  media,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const navigate = useNavigate();
  const basePath =
    media === "IMAGE"
      ? APP_ROUTES_KEY.generation.image.path
      : APP_ROUTES_KEY.generation.video.path;

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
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
              void navigate(
                `${basePath}?prompt=${encodeURIComponent(prompt)}`,
                { replace: true },
              );
            }}
            className="hover-capable:hover:border-primary/40 hover-capable:hover:bg-primary/10"
          >
            {label}
          </Chip>
        );
      })}
    </div>
  );
};
