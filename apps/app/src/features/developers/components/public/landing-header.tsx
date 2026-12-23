import type { FC } from "react";
import { Link } from "react-router";

import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { MemberLink } from "./member-link";

const SECTIONS = [
  ["#connect", "pages.developers.public.navConnect"],
  ["#models", "pages.developers.tabs.models"],
  ["#faq", "pages.developers.faq.title"],
] as const;

export const LandingHeader: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <header className="sticky top-0 z-20 border-b glass pt-[env(safe-area-inset-top)] border-glass-edge-light">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          to={APP_ROUTES_KEY.app.path}
          className="flex min-h-touch items-center gap-3 rounded-control focus-ring"
        >
          <img
            src="/android-chrome-192x192.png"
            alt=""
            aria-hidden="true"
            className="size-8 rounded-control object-cover"
          />
          <span className="text-headline font-semibold">
            {t("pages.developers.public.brand")}
          </span>
        </Link>
        <nav
          aria-label={t("pages.developers.public.navLabel")}
          className="hidden items-center gap-5 text-subhead text-muted-foreground md:flex"
        >
          {SECTIONS.map(([href, labelKey]) => (
            <a
              key={href}
              href={href}
              className="rounded-control focus-ring transition-colors hover:text-foreground"
            >
              {t(labelKey)}
            </a>
          ))}
        </nav>
        <MemberLink size="sm" />
      </div>
    </header>
  );
};
