import type { FC } from "react";
import { ImageIcon, SlidersHorizontalIcon, VideoIcon } from "@animateicons/react/lucide";

import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const studioItems = [
  { icon: ImageIcon, title: "imageTitle", description: "imageDescription" },
  { icon: VideoIcon, title: "videoTitle", description: "videoDescription" },
  {
    icon: SlidersHorizontalIcon,
    title: "editTitle",
    description: "editDescription",
  },
] as const;

const PreviewStudio: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <section
      id="studio"
      className="relative mx-auto w-full max-w-7xl px-5 pb-24 lg:px-8"
    >
      <div className="mb-8">
        <p className="mb-2 text-sm font-medium text-primary">
          {t("pages.designPreview.studio.label")}
        </p>
        <h2 className="text-2xl font-semibold sm:text-3xl">
          {t("pages.designPreview.studio.title")}
        </h2>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {studioItems.map(({ icon: Icon, title, description }) => (
          <article
            key={title}
            className="group min-h-52 rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/30 hover:bg-muted"
          >
            <div className="mb-12 flex size-11 items-center justify-center rounded-xl border border-border bg-foreground/5 text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-medium">
              {t(`pages.designPreview.studio.${title}`)}
            </h3>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              {t(`pages.designPreview.studio.${description}`)}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default PreviewStudio;
