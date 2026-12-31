import {
  CameraIcon,
  ClapperboardIcon,
  ImageIcon,
  LayoutTemplateIcon,
  ScissorsIcon,
  SparklesIcon,
  TagIcon,
  UserIcon,
} from "@animateicons/react/lucide";

import { Card } from "@perpix/ui/components/card";
import { IconWell } from "@perpix/ui/components/icon-well";
import { toast } from "@perpix/ui/components/toast";
import type { DynamicConfigForm } from "@/features/dynamic-config";
import { useAppTranslate } from "@/shared/hooks";
import { AREA_HUES } from "@/shared/lib/area-hues";
import { trackEvent } from "@/shared/lib/analytics";
import {
  getAvailableTemplates,
  type StudioMedia,
  type StudioTemplate,
} from "../model/templates";
import { PlanNudge } from "./plan-nudge";

const ICONS: Record<string, typeof SparklesIcon> = {
  productPhoto: CameraIcon,
  productCutout: ScissorsIcon,
  reelsCover: LayoutTemplateIcon,
  discountPoster: TagIcon,
  portrait: UserIcon,
  productTeaser: ClapperboardIcon,
  livePhoto: ImageIcon,
  pageIntro: SparklesIcon,
};

interface StudioIntroProps {
  media: StudioMedia;
  dynamicForm: DynamicConfigForm;
  disabled?: boolean;
  onPick: (config: Record<string, unknown>) => void;
}

/** The empty studio: one sentence and a few starting points, each with the blanks the user fills in. */
export function StudioIntro({
  media,
  dynamicForm,
  disabled,
  onPick,
}: StudioIntroProps) {
  const { t } = useAppTranslate();
  const hue = media === "IMAGE" ? AREA_HUES.image : AREA_HUES.video;
  const templates = getAvailableTemplates(media, dynamicForm);
  const pick = (template: StudioTemplate) => {
    const previous = String(dynamicForm.getValues("prompt") ?? "");
    const isOwnText = !templates.some(
      ({ id }) =>
        t(`pages.generation.studio.templates.${id}.prompt`) === previous,
    );
    trackEvent("generation_template_used");
    onPick({
      ...template.config,
      ...template.requires,
      prompt: t(`pages.generation.studio.templates.${template.id}.prompt`),
    });
    if (previous.trim() && isOwnText) {
      toast(t("pages.generation.studio.templateReplaced"), {
        action: {
          label: t("pages.generation.studio.templateUndo"),
          onClick: () => onPick({ prompt: previous }),
        },
      });
    }
  };

  return (
    <div
      data-generation-intro
      className="mx-auto flex w-full flex-1 animate-intro-enter flex-col items-center justify-center gap-section py-6 text-center motion-reduce:animate-none"
    >
      <div className="flex flex-col gap-group">
        <h1 className="text-title-1 font-bold text-balance">
          {t(
            media === "IMAGE"
              ? "pages.generation.studio.imageTitle"
              : "pages.generation.studio.videoTitle",
          )}
        </h1>
        <p className="text-subhead text-balance text-muted-foreground">
          {t("pages.generation.studio.subtitle")}
        </p>
      </div>
      <ul className="grid w-full grid-cols-2 gap-group sm:flex sm:flex-wrap sm:justify-center">
        {templates.map((template) => {
          const Icon = ICONS[template.id] ?? SparklesIcon;
          return (
            <li
              key={template.id}
              className="min-w-0 last:odd:col-span-2 sm:max-w-56 sm:flex-1 sm:basis-36"
            >
              <Card
                interactive
                hue={hue}
                disabled={disabled}
                className="h-full w-full items-start gap-group p-inset-sm text-start"
                render={<button type="button" />}
                onClick={() => pick(template)}
              >
                <IconWell size="sm" hue={hue}>
                  <Icon aria-hidden="true" />
                </IconWell>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-subhead font-semibold">
                    {t(
                      `pages.generation.studio.templates.${template.id}.label`,
                    )}
                  </span>
                  <span className="text-caption text-muted-foreground">
                    {t(`pages.generation.studio.templates.${template.id}.hint`)}
                  </span>
                </span>
              </Card>
            </li>
          );
        })}
      </ul>
      <PlanNudge media={media} moment="start" />
    </div>
  );
}
