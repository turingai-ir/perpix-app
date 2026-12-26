import type { ComponentType } from "react";
type LucideIcon = ComponentType<{
  size?: number;
  className?: string;
  color?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;
import { useMemo, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@perpix/ui/components/sheet";
import {
  ChevronDownIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  MessageSquareTextIcon,
  SearchIcon,
  ShieldCheckIcon,
  UsersIcon,
  CreditCardIcon,
  WalletIcon,
  ArrowLeftRightIcon,
  TrendingUpIcon,
  SparklesIcon,
  PackageIcon,
  PercentIcon,
  HistoryIcon,
  BotIcon,
  CpuIcon,
  BoxesIcon,
  ServerIcon,
  FilesIcon,
  CaptionsIcon,
  ShieldIcon,
  KeyRoundIcon,
  ShieldAlertIcon,
  XIcon,
} from "@animateicons/react/lucide";
import { useMutation } from "@tanstack/react-query";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { signOut } from "@/features/auth/session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useAppTranslate } from "@/hooks";
import { APP_ROUTES_KEY } from "@/router/routes";

interface NavGroup {
  sectionKey?: string;
  items: readonly {
    path: string;
    label: string;
    icon: LucideIcon;
  }[];
}

const navGroups: readonly NavGroup[] = [
  {
    items: [
      {
        path: APP_ROUTES_KEY.overview.path,
        label: "overview.title",
        icon: LayoutDashboardIcon,
      },
      {
        path: APP_ROUTES_KEY.users.list.path,
        label: "features.users.menuTitle",
        icon: UsersIcon,
      },
    ],
  },
  {
    sectionKey: "features.finance.menuSection",
    items: [
      {
        path: APP_ROUTES_KEY.finance.payments.list.path,
        label: "features.finance.payments.menuTitle",
        icon: CreditCardIcon,
      },
      {
        path: APP_ROUTES_KEY.finance.wallets.list.path,
        label: "features.finance.wallets.menuTitle",
        icon: WalletIcon,
      },
      {
        path: APP_ROUTES_KEY.finance.transactions.path,
        label: "features.finance.transactions.menuTitle",
        icon: ArrowLeftRightIcon,
      },
      {
        path: APP_ROUTES_KEY.finance.topupPolicy.path,
        label: "features.finance.topupPolicy.menuTitle",
        icon: PercentIcon,
      },
      {
        path: APP_ROUTES_KEY.finance.exchangeRate.path,
        label: "features.finance.exchangeRate.menuTitle",
        icon: TrendingUpIcon,
      },
    ],
  },
  {
    sectionKey: "features.subscriptions.menuSection",
    items: [
      {
        path: APP_ROUTES_KEY.subscriptions.list.path,
        label: "features.subscriptions.menuTitle",
        icon: SparklesIcon,
      },
      {
        path: APP_ROUTES_KEY.subscriptions.plans.path,
        label: "features.subscriptions.plans.menuTitle",
        icon: PackageIcon,
      },
      {
        path: APP_ROUTES_KEY.subscriptions.operations.path,
        label: "features.subscriptions.operations.menuTitle",
        icon: HistoryIcon,
      },
    ],
  },
  {
    sectionKey: "features.ai.menuSection",
    items: [
      {
        path: APP_ROUTES_KEY.ai.tasks.list.path,
        label: "features.ai.tasks.menuTitle",
        icon: BotIcon,
      },
      {
        path: APP_ROUTES_KEY.ai.gateway.list.path,
        label: "features.ai.gateway.menuTitle",
        icon: CpuIcon,
      },
      {
        path: APP_ROUTES_KEY.ai.models.path,
        label: "features.ai.models.menuTitle",
        icon: BoxesIcon,
      },
      {
        path: APP_ROUTES_KEY.ai.providers.path,
        label: "features.ai.providers.menuTitle",
        icon: ServerIcon,
      },
      {
        path: APP_ROUTES_KEY.ai.llmUsage.path,
        label: "features.ai.llmUsage.menuTitle",
        icon: HistoryIcon,
      },
    ],
  },
  {
    sectionKey: "features.studio.menuSection",
    items: [
      {
        path: APP_ROUTES_KEY.studio.captionPresets.path,
        label: "features.studio.captionPresets.menuTitle",
        icon: CaptionsIcon,
      },
    ],
  },
  {
    sectionKey: "features.files.menuSection",
    items: [
      {
        path: APP_ROUTES_KEY.files.list.path,
        label: "features.files.menuTitle",
        icon: FilesIcon,
      },
    ],
  },
  {
    sectionKey: "features.security.menuSection",
    items: [
      {
        path: APP_ROUTES_KEY.security.sessions.path,
        label: "features.security.sessions.menuTitle",
        icon: ShieldIcon,
      },
      {
        path: APP_ROUTES_KEY.security.tokens.path,
        label: "features.security.tokens.menuTitle",
        icon: KeyRoundIcon,
      },
      {
        path: APP_ROUTES_KEY.security.audit.path,
        label: "features.security.audit.menuTitle",
        icon: ShieldAlertIcon,
      },
    ],
  },
  {
    sectionKey: "navigation.tools",
    items: [
      {
        path: APP_ROUTES_KEY.smsTest.path,
        label: "smsTest.title",
        icon: MessageSquareTextIcon,
      },
    ],
  },
] as const;

export function AdminLayout() {
  const { t } = useAppTranslate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [navQuery, setNavQuery] = useState("");
  const [collapsedSections, setCollapsedSections] = useState<
    Record<string, boolean>
  >({});
  const logout = useMutation({ mutationFn: signOut, networkMode: "always" });

  const normalizedQuery = navQuery.trim().toLowerCase();

  const filteredGroups = useMemo(() => {
    if (!normalizedQuery) return navGroups;
    return navGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => {
          const translated = t(item.label, {
            defaultValue: item.label,
          }).toLowerCase();
          return (
            translated.includes(normalizedQuery) ||
            item.path.toLowerCase().includes(normalizedQuery)
          );
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [normalizedQuery, t]);

  const activeItem = useMemo(() => {
    for (const group of navGroups) {
      for (const item of group.items) {
        if (pathname === item.path || pathname.startsWith(`${item.path}/`)) {
          return item;
        }
      }
    }
    return null;
  }, [pathname]);

  const toggleSection = (key: string) => {
    setCollapsedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const sidebarBody = (onNavigate?: () => void) => (
    <>
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
          <ShieldCheckIcon aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-bold">{t("overview.brand")}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {t("overview.admin")}
          </p>
        </div>
      </div>

      <div className="relative mb-4">
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          value={navQuery}
          onChange={(e) => setNavQuery(e.target.value)}
          placeholder="جستجوی سریع بخش‌ها..."
          aria-label="جستجوی سریع منو"
          className="h-9 ps-9 pe-10 text-xs pointer-coarse:h-10 pointer-coarse:text-base"
        />
        {navQuery && (
          <button
            type="button"
            onClick={() => setNavQuery("")}
            aria-label="پاک کردن جستجو"
            {...iconAnimationProps()}
            className="absolute end-1.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground pointer-coarse:size-9"
          >
            <XIcon className="size-3.5" />
          </button>
        )}
      </div>

      <nav aria-label={t("navigation.main")} className="space-y-4">
        {filteredGroups.length === 0 ? (
          <p className="px-3 py-4 text-center text-xs text-muted-foreground">
            بخشی با این نام پیدا نشد.
          </p>
        ) : (
          filteredGroups.map((group, groupIdx) => {
            const sectionKey = group.sectionKey ?? `group-${groupIdx}`;
            const hasActiveItem = group.items.some(
              (item) =>
                pathname === item.path || pathname.startsWith(`${item.path}/`),
            );
            const isCollapsed =
              !normalizedQuery &&
              !hasActiveItem &&
              Boolean(collapsedSections[sectionKey]);

            return (
              <div key={sectionKey} className="space-y-1">
                {group.sectionKey && (
                  <button
                    type="button"
                    onClick={() => toggleSection(sectionKey)}
                    aria-expanded={!isCollapsed}
                    {...iconAnimationProps()}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-caption font-semibold tracking-wider text-muted-foreground uppercase transition-colors hover:bg-muted/60 hover:text-foreground pointer-coarse:min-h-10"
                  >
                    <span>
                      {t(group.sectionKey, {
                        defaultValue: group.sectionKey,
                      })}
                    </span>
                    <ChevronDownIcon
                      aria-hidden="true"
                      className={cn(
                        "size-3.5 transition-transform",
                        isCollapsed && "rotate-90 rtl:rotate-90 ltr:-rotate-90",
                      )}
                    />
                  </button>
                )}
                {!isCollapsed && (
                  <div className="space-y-1">
                    {group.items.map(({ path, label, icon: Icon }) => (
                      <NavLink
                        key={path}
                        to={path}
                        onClick={() => onNavigate?.()}
                        {...iconAnimationProps()}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors pointer-coarse:min-h-10 ${isActive ? "bg-primary/10 font-semibold text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`
                        }
                      >
                        <Icon
                          aria-hidden="true"
                          className="size-4.5 shrink-0"
                        />
                        <span className="truncate">
                          {t(label, { defaultValue: label })}
                        </span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </nav>

      <div className="mt-6 border-t border-border pt-4 lg:mt-auto">
        <Button
          variant="ghost"
          className="w-full cursor-pointer justify-start text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          <LogOutIcon aria-hidden="true" className="size-4" />
          {t("overview.logout")}
        </Button>
      </div>
    </>
  );

  return (
    <div dir="rtl" className="min-h-dvh bg-muted/30 text-foreground lg:flex">
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-card/95 px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-3 backdrop-blur-sm lg:hidden">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <ShieldCheckIcon aria-hidden="true" className="size-4" />
          </span>
          <span className="truncate text-sm font-bold">
            {activeItem
              ? t(activeItem.label, { defaultValue: activeItem.label })
              : t("overview.brand")}
          </span>
        </div>
        <Button
          variant="outline"
          size="icon"
          aria-label={t("navigation.toggle")}
          aria-expanded={open}
          aria-controls="admin-mobile-sidebar"
          className="shrink-0 pointer-coarse:size-10"
          onClick={() => setOpen(!open)}
        >
          {open ? <XIcon /> : <MenuIcon />}
        </Button>
      </header>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          id="admin-mobile-sidebar"
          side="inline-start"
          variant="flat"
          closeLabel="بستن منو"
          className="w-[min(85vw,18rem)] p-4 lg:hidden"
        >
          <SheetTitle className="sr-only">{t("navigation.main")}</SheetTitle>
          <SheetDescription className="sr-only">
            {t("overview.brand")}
          </SheetDescription>
          <div className="flex min-h-full flex-col pt-10">{sidebarBody(() => setOpen(false))}</div>
        </SheetContent>
      </Sheet>

      <aside
        id="admin-sidebar"
        className="sticky top-0 hidden h-dvh w-68 shrink-0 flex-col overflow-y-auto overscroll-contain border-e border-border bg-card p-4 lg:flex"
      >
        {sidebarBody()}
      </aside>
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}
