import { supportMailto } from "@/features/legal";
import { isStoreBuild } from "@/shared/lib/app-store";

/** Where support is asked for. The stores do not accept a messenger as the way to get service. */
export const supportLink = (): { href: string; label: string } => {
  const telegram = (
    import.meta.env.VITE_APP_TELEGRAM_SUPPORT as string | undefined
  )?.trim();
  if (isStoreBuild() || !telegram) {
    return { href: supportMailto(), label: "pages.legal.settings.support" };
  }
  return {
    href: telegram,
    label: "pages.app.layout.sidebar.user.telegramSupport",
  };
};
