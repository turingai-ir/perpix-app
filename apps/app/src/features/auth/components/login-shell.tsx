import { edition } from "#edition";
import type { PropsWithChildren } from "react";
import { Link } from "react-router";
import {
  CameraIcon,
  FilmIcon,
  TerminalIcon,
  WandSparklesIcon,
} from "@animateicons/react/lucide";

import { APP_ROUTES_KEY } from "@/app/router/routes";
import { LegalLink, SUPPORT_EMAIL, supportMailto } from "@/features/legal";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { cn } from "@/shared/lib/utils";
import LoginArtwork from "./login-artwork";
import AuthCelebration from "./auth-celebration";

/*
 * A phone shows the whole first step without scrolling: the decoration goes first (artwork, then hero, notes and
 * footer), and with the keyboard up or the phone on its side only the form is left. What still does not fit, such
 * as a sign-up with an error, scrolls.
 */
const PAGE_CLASS =
  "group/login flex min-h-dvh flex-col overflow-hidden px-[clamp(20px,5vw,80px)] pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-foreground caret-primary max-md:px-4 max-md:pt-[calc(0.75rem+env(safe-area-inset-top))] max-md:pb-[calc(0.75rem+env(safe-area-inset-bottom))] short:pt-[calc(0.5rem+env(safe-area-inset-top))] short:pb-[calc(0.5rem+env(safe-area-inset-bottom))] [&_::selection]:bg-(--selection) [&_::selection]:text-(--selection-foreground)";

/** Left out while the keyboard is up or a phone lies on its side. */
const ROOMY_ONLY = "short:hidden [html[data-keyboard]_&]:max-lg:hidden";

/* Restyles the auth card/inputs/buttons rendered inside the login panel. */
const FORMS_CLASS = [
  "relative grid",
  "[&_[data-slot=card]]:max-w-none [&_[data-slot=card]]:gap-5 [&_[data-slot=card]]:overflow-visible [&_[data-slot=card]]:rounded-none [&_[data-slot=card]]:border-0 [&_[data-slot=card]]:bg-transparent [&_[data-slot=card]]:p-0 [&_[data-slot=card]]:text-foreground [&_[data-slot=card]]:shadow-none",
  "[&_[data-slot=card-header]]:gap-0 [&_[data-slot=card-header]]:p-0 [&_[data-slot=card-content]]:p-0",
  "[&_[data-slot=card-title]_h2]:max-w-95 [&_[data-slot=card-title]_h2]:text-[clamp(32px,2.8vw,41px)] [&_[data-slot=card-title]_h2]:leading-tight [&_[data-slot=card-title]_h2]:font-extrabold [&_[data-slot=card-title]_h2]:tracking-tighter [&_[data-slot=card-title]_h2]:text-balance max-md:[&_[data-slot=card-title]_h2]:text-title-1 short:[&_[data-slot=card-title]_h2]:text-title-2",
  "[&_[data-slot=card-description]]:mt-2 short:[&_[data-slot=card-description]]:hidden [&_[data-slot=card-description]_p]:text-sm [&_[data-slot=card-description]_p]:leading-relaxed [&_[data-slot=card-description]_p]:text-muted-foreground [&_form_p]:text-sm [&_form_p]:leading-relaxed [&_form_p]:text-muted-foreground",
  "[&_label]:mb-1.5 [&_label]:text-sm [&_label]:font-bold [&_label]:text-foreground",
  "[&_input]:h-10",
  "[&_input[aria-invalid=true]]:border-destructive [&_p[data-slot=form-message]]:text-destructive",
  "[&_[data-slot=card-footer]]:justify-between [&_[data-slot=card-footer]]:gap-x-3 [&_[data-slot=card-footer]]:gap-y-1.5 [&_[data-slot=card-footer]]:border-t [&_[data-slot=card-footer]]:border-foreground/14 [&_[data-slot=card-footer]]:bg-transparent [&_[data-slot=card-footer]]:px-0 [&_[data-slot=card-footer]]:pt-4.5 [&_[data-slot=card-footer]]:pb-0 [&_[data-slot=card-footer]_p]:text-sm [&_[data-slot=card-footer]_p]:font-bold [&_[data-slot=card-footer]_p]:text-primary",
].join(" ");

const FORM_SECTION_CLASS =
  "relative isolate col-start-1 row-start-1 w-full max-w-127.5 justify-self-center overflow-hidden rounded-overlay glass p-[clamp(24px,2.6vw,36px)] text-foreground before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-(image:--brand-gradient) before:content-[''] max-md:col-start-1 max-md:row-start-2 max-md:max-w-122.5 max-md:p-5 short:col-span-2 short:col-start-1 short:py-4";

interface LoginShellProps extends PropsWithChildren {
  celebrating?: boolean;
}

export default function LoginShell({
  children,
  celebrating = false,
}: LoginShellProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const hasGeneration = edition.sidebar.some(
    (item) => item.href === APP_ROUTES_KEY.generation.image.path,
  );
  const hasApi = edition.sidebar.some(
    (item) => item.href === APP_ROUTES_KEY.developers.path,
  );

  return (
    <main className={PAGE_CLASS}>
      {celebrating ? <AuthCelebration /> : null}
      <header
        className={cn(
          "relative z-2 flex items-center justify-between gap-4",
          ROOMY_ONLY,
        )}
      >
        <div className="flex items-center gap-2.5 text-xl font-extrabold">
          <img
            className="[mask-image:url('/android-chrome-512x512.png')] [mask-mode:luminance] [mask-size:100%_100%]"
            src="/android-chrome-192x192.png"
            width="40"
            height="40"
            alt=""
          />
          <span>{t("pages.auth.login.visual.brand")}</span>
        </div>
        <span className="text-xs text-muted-foreground max-[390px]:hidden max-md:text-caption">
          {t("pages.auth.login.visual.studio")}
        </span>
      </header>
      <div className="mx-auto my-6 grid w-full max-w-330 flex-1 grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-center gap-[clamp(32px,7vw,112px)] max-md:my-3 max-md:grid-cols-1 max-md:content-center max-md:gap-4 short:my-0">
        <section
          className={cn(
            "relative col-start-2 row-start-1 min-w-0 px-5 pt-[min(clamp(300px,32vw,430px),38dvh)] pb-9.5 max-md:col-start-1 max-md:px-0 max-md:pt-24 max-md:pb-0 max-md:text-center max-md:[@media(max-height:47.5rem)]:pt-0 max-md:[@media(max-height:47.5rem)]:[&_[data-login-artwork]]:hidden",
            // From the second step on, the form needs the room.
            "max-md:group-has-[[data-auth-step]:not([data-auth-step=phone])]/login:hidden max-md:[@media(max-height:37.5rem)]:hidden",
            ROOMY_ONLY,
          )}
          aria-labelledby="login-hero-title"
        >
          <LoginArtwork />
          <div className="relative z-1 max-w-130 max-md:mx-auto">
            <h1
              id="login-hero-title"
              className="m-0 text-[clamp(38px,3.9vw,60px)] leading-snug font-extrabold tracking-tight text-balance max-md:text-title-2 max-md:leading-normal"
            >
              {t("pages.auth.login.visual.title")}
              <br className="max-md:hidden" />
              <span className="text-primary max-md:before:content-['_']">
                {t("pages.auth.login.visual.titleAccent")}
              </span>
            </h1>
            <p className="mt-4.5 max-w-105 text-headline leading-loose text-muted-foreground max-md:hidden">
              {t(
                hasGeneration
                  ? "pages.auth.login.visual.description"
                  : "pages.auth.login.visual.descriptionStudio",
              )}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-foreground/85 max-md:hidden [&_a]:inline-flex [&_a]:items-center [&_a]:gap-2 [&_span]:inline-flex [&_span]:items-center [&_span]:gap-2 [&_svg]:text-primary">
              <span>
                <WandSparklesIcon size={16} aria-hidden="true" />
                {t("pages.auth.login.visual.subtitles")}
              </span>
              {hasGeneration ? (
                <>
                  <span>
                    <CameraIcon size={16} aria-hidden="true" />
                    {t("pages.auth.login.visual.image")}
                  </span>
                  <span>
                    <FilmIcon size={16} aria-hidden="true" />
                    {t("pages.auth.login.visual.video")}
                  </span>
                </>
              ) : null}
              {hasApi ? (
                <Link
                  to={APP_ROUTES_KEY.apiShowcase.path}
                  className="rounded-control font-medium text-primary underline-offset-4 focus-ring hover:underline"
                >
                  <TerminalIcon size={16} aria-hidden="true" />
                  {t("pages.auth.login.visual.apiLink")}
                </Link>
              ) : null}
            </div>
          </div>
        </section>
        <section
          className={FORM_SECTION_CLASS}
          aria-label={t("pages.auth.login.title")}
        >
          <div className={FORMS_CLASS}>{children}</div>
          <div
            className={cn(
              "mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-caption text-muted-foreground",
              ROOMY_ONLY,
            )}
          >
            {hasApi ? (
              <Link
                to={APP_ROUTES_KEY.apiShowcase.path}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                {t("pages.auth.login.visual.apiLink")}
              </Link>
            ) : null}
            <LegalLink
              document="terms"
              className="underline-offset-4 hover:text-foreground hover:underline"
            >
              {t("pages.legal.settings.terms")}
            </LegalLink>
            <LegalLink
              document="privacy"
              className="underline-offset-4 hover:text-foreground hover:underline"
            >
              {t("pages.legal.settings.privacy")}
            </LegalLink>
            <a
              href={supportMailto()}
              className="underline-offset-4 hover:text-foreground hover:underline"
            >
              <bdi dir="ltr">{SUPPORT_EMAIL}</bdi>
            </a>
          </div>
          <div className="mt-5 flex items-start gap-2.5 border-t border-foreground/11 pt-4 max-md:hidden short:hidden [@media(max-height:56rem)]:hidden">
            <span
              className="text-xl leading-tight text-primary"
              aria-hidden="true"
            >
              ✳
            </span>
            <p className="m-0 text-start text-xs leading-loose text-muted-foreground">
              {t("pages.auth.login.visual.note")}
            </p>
          </div>
        </section>
      </div>
      <footer
        className={cn(
          "flex items-center justify-between gap-4 border-t border-(--glass-border) pt-4 text-xs text-muted-foreground max-md:hidden short:hidden",
        )}
      >
        <span>{t("pages.auth.login.visual.footer")}</span>
        <span
          className="text-caption font-bold tracking-[0.18em]"
          aria-hidden="true"
        >
          PERPIX AI
        </span>
      </footer>
    </main>
  );
}
