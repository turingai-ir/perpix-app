import {
  ArrowUpLeftIcon,
  RefreshCwIcon,
  SparklesIcon,
} from "@animateicons/react/lucide";
import { Link } from "react-router";
import { Button, buttonVariants } from "@perpix/ui/components/button";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@/shared/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { GalleryBrandEntrance } from "./gallery-brand-entrance";
import { GalleryOrbit } from "./gallery-orbit";

const pill =
  "min-h-touch rounded-full px-[1.15rem] transition-[color,background-color,border-color,transform] duration-140 ease-out-quint active:scale-[0.97] hover:-translate-y-px motion-reduce:duration-[0.01ms] motion-reduce:hover:transform-none";

export function GalleryHeader({
  refreshing,
  onRefresh,
}: {
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <header className="relative isolate grid min-h-68 grid-cols-[minmax(0,1fr)_clamp(10rem,22vw,18rem)] items-center gap-[clamp(18px,4vw,56px)] overflow-hidden rounded-[clamp(24px,3vw,34px)] border glass-flat border-border bg-card p-[clamp(24px,4vw,52px)] shadow-raised after:pointer-events-none after:absolute after:inset-[auto_-8%_-72%_24%] after:-z-10 after:h-[125%] after:rounded-[50%] after:bg-[radial-gradient(circle,color-mix(in_oklch,var(--primary)_18%,transparent),transparent_68%)] after:content-[''] contrast-more:border-foreground/44 max-[430px]:grid-cols-1 max-md:min-h-0 max-md:grid-cols-1 max-md:rounded-card max-md:p-3 max-md:shadow-none short:min-h-0 short:grid-cols-1 short:rounded-card short:p-3 short:shadow-none">
      <div className="relative z-2 max-w-176 max-md:flex max-md:items-center max-md:justify-between max-md:gap-3 short:flex short:items-center short:justify-between short:gap-3">
        <div className="mb-4 inline-flex min-h-8 items-center gap-2 rounded-full border border-primary/24 bg-primary/8 px-3 text-xs font-[650] text-[color-mix(in_srgb,var(--foreground)_76%,var(--primary))] max-md:hidden short:hidden">
          <SparklesIcon className="size-4" aria-hidden="true" />
          {t("pages.gallery.studio.eyebrow")}
        </div>
        <h1 className="max-w-[18ch] text-[clamp(2rem,4vw,3.75rem)] leading-[1.25] font-[730] tracking-[-0.035em] text-balance max-md:text-title-3 max-md:tracking-normal short:text-title-3 short:tracking-normal">
          {t("pages.gallery.studio.title")}
        </h1>
        <p className="mt-3 max-w-160 text-[clamp(0.9rem,1.5vw,1rem)] leading-[2] font-[450] text-pretty text-foreground/66 max-md:hidden short:hidden">
          {t("pages.gallery.studio.description")}
        </p>
        <div className="mt-6 flex flex-wrap gap-3 max-md:mt-0 max-md:flex-none max-md:flex-nowrap max-md:gap-2 short:mt-0 short:flex-none short:flex-nowrap short:gap-2">
          <Link
            to="/"
            {...iconAnimationProps()}
            className={cn(
              buttonVariants(),
              pill,
              "shadow-[inset_0_1px_color-mix(in_oklch,var(--night-foreground)_20%,transparent),0_12px_36px_-18px_color-mix(in_srgb,var(--primary)_70%,transparent)] max-md:px-4 max-md:shadow-none max-[22rem]:px-3 short:px-4 short:shadow-none max-[22rem]:[&_svg]:hidden",
            )}
          >
            <span>{t("pages.gallery.studio.create")}</span>
            <ArrowUpLeftIcon aria-hidden="true" className="ltr:rotate-90" />
          </Link>
          <Button
            variant="outline"
            className={cn(
              pill,
              "max-md:w-11 max-md:p-0 short:w-11 short:p-0 max-md:[&_span]:hidden short:[&_span]:hidden",
            )}
            aria-label={t("pages.gallery.actions.refresh")}
            disabled={refreshing}
            onClick={onRefresh}
          >
            <RefreshCwIcon
              aria-hidden="true"
              className={refreshing ? "motion-safe:animate-spin" : ""}
            />
            <span>{t("pages.gallery.actions.refresh")}</span>
          </Button>
        </div>
      </div>
      <div className="relative z-1 w-full max-w-68 justify-self-center max-md:hidden short:hidden [&_[data-brand-entrance]]:max-w-full">
        <GalleryBrandEntrance />
      </div>
      <GalleryOrbit />
    </header>
  );
}
