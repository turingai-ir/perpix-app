import { supportMailto } from "@/features/legal";
import { isStoreBuild } from "@/shared/lib/app-store";

/** Where support is asked for. The stores do not accept a messenger as the way to get service. */
export const supportLink = (): { href: string | undefined; label: string } =>
  isStoreBuild()
    ? { href: supportMailto(), label: "pages.legal.settings.support" }
    : {
        href: import.meta.env.VITE_APP_TELEGRAM_SUPPORT,
        label: "pages.app.layout.sidebar.user.telegramSupport",
      };
