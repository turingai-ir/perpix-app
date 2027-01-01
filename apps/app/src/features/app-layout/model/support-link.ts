import { APP_ROUTES_KEY } from "@/app/router/routes";
import { supportMailto } from "@/features/legal";
import { isStoreBuild } from "@/shared/lib/app-store";

export interface SupportLink {
  href: string;
  label: string;
  /** A page of the app, not something that opens outside it. */
  inApp: boolean;
}

/**
 * Where support is asked for: the chat of the app while the server has it on. Otherwise the messenger, or the mail in
 * a store build, as the stores do not accept a messenger as the way to get service.
 */
export const supportLink = (chatIsOn: boolean): SupportLink => {
  if (chatIsOn) {
    return {
      href: APP_ROUTES_KEY.support.path,
      label: "pages.support.title",
      inApp: true,
    };
  }
  const telegram = (
    import.meta.env.VITE_APP_TELEGRAM_SUPPORT as string | undefined
  )?.trim();
  if (isStoreBuild() || !telegram) {
    return {
      href: supportMailto(),
      label: "pages.legal.settings.support",
      inApp: false,
    };
  }
  return {
    href: telegram,
    label: "pages.app.layout.sidebar.user.telegramSupport",
    inApp: false,
  };
};
