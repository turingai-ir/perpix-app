import {
  CheckIcon,
  ClapperboardIcon,
  LoaderCircleIcon,
  SparklesIcon,
} from "@animateicons/react/lucide";

import { Card } from "@perpix/ui/components/card";
import { IconWell } from "@perpix/ui/components/icon-well";
import { cn } from "@perpix/ui/lib/utils";
import { AREA_HUES } from "@/shared/lib/area-hues";
import { useAppTranslate } from "@/shared/hooks";
import type { GenerationFocusPhase } from "../hooks/use-studio-page";
import type { StudioMedia } from "../model/templates";

const PHASES: GenerationFocusPhase[] = ["submitting", "queued", "processing"];

/** Where the running generation is, and that the page may be left. */
export function FocusState({
  phase,
  media,
}: {
  phase: GenerationFocusPhase;
  media: StudioMedia;
}) {
  const { t } = useAppTranslate();
  const activeIndex = PHASES.indexOf(phase);
  const key = `pages.generation.${media === "IMAGE" ? "image" : "video"}.focus`;

  return (
    <Card
      padding="sm"
      role="status"
      data-generation-focus
      className="ms-auto w-full max-w-3xl animate-reveal gap-group motion-reduce:animate-none"
    >
      <div className="flex items-start gap-group">
        <IconWell hue={media === "VIDEO" ? AREA_HUES.video : AREA_HUES.image}>
          {media === "VIDEO" ? (
            <ClapperboardIcon aria-hidden="true" />
          ) : (
            <SparklesIcon aria-hidden="true" />
          )}
        </IconWell>
        <div className="min-w-0">
          <p className="text-subhead font-semibold">{t(`${key}.${phase}`)}</p>
          <p className="text-footnote text-muted-foreground">
            {t(`${key}.lockedHint`)}
          </p>
        </div>
      </div>
      <ol
        aria-label={t(`${key}.progressLabel`)}
        className="grid grid-cols-3 gap-group"
      >
        {PHASES.map((item, index) => {
          const isActive = index === activeIndex;
          const isReached = index <= activeIndex;
          return (
            <li
              key={item}
              aria-current={isActive ? "step" : undefined}
              className={cn(
                "flex min-w-0 items-center gap-1 border-t-2 pt-2 text-caption",
                isReached
                  ? "border-primary text-foreground"
                  : "border-border text-muted-foreground",
              )}
            >
              {index < activeIndex ? (
                <CheckIcon aria-hidden="true" className="size-4 shrink-0" />
              ) : null}
              {isActive ? (
                <LoaderCircleIcon
                  aria-hidden="true"
                  data-keep-motion
                  className="size-4 shrink-0 animate-spin motion-reduce:animate-none"
                />
              ) : null}
              {t(`${key}.steps.${item}`)}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
