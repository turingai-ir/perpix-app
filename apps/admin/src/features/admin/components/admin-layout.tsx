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
  SettingsIcon,
  WorkflowIcon,
} from "@animateicons/react/lucide";
import { useMutation } from "@tanstack/react-query";
import type { Hue } from "@perpix/ui/lib/hue";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { signOut } from "@/features/auth/session";
import { Button } from "@perpix/ui/components/button";
import { IconWell } from "@perpix/ui/components/icon-well";
import { Input } from "@perpix/ui/components/input";
import { Typography } from "@perpix/ui/components/typography";
import { AREA_HUES } from "@/lib/area-hues";
import { cn } from "@/lib/utils";
import { useAppTranslate } from "@/hooks";
import { APP_ROUTES_KEY } from "@/router/routes";

interface NavGroup {
  sectionKey?: string;
  /** The colour of the section (`AREA_HUES`); left out for what belongs to no part of the product. */
  hue?: Hue;
  items: readonly {
    path: string;
    label: string;
    icon: LucideIcon;
    /** Where one item differs from its section. */
    hue?: Hue;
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
        hue: AREA_HUES.users,
      },
    ],
  },
  {
    sectionKey: "features.finance.menuSection",
    hue: AREA_HUES.finance,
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
    hue: AREA_HUES.finance,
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
    hue: AREA_HUES.ai,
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
    hue: AREA_HUES.studio,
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
    hue: AREA_HUES.files,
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
        path: APP_ROUTES_KEY.settings.path,
        label: "serviceSettings.title",
        icon: SettingsIcon,
      },
      {
        path: APP_ROUTES_KEY.jobs.path,
        label: "backgroundJobs.title",
        icon: WorkflowIcon,
      },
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
        <IconWell tone="primary">
          <ShieldCheckIcon />
        </IconWell>
        <div className="min-w-0">
          <Typography variant="headline" weight="semibold" truncate>
            {t("overview.brand")}
          </Typography>
          <Typography variant="footnote" tone="muted" truncate>
            {t("overview.admin")}
          </Typography>
        </div>
      </div>

      <Input
        type="search"
        value={navQuery}
        onChange={(e) => setNavQuery(e.target.value)}
        placeholder="جستجوی سریع بخش‌ها..."
        aria-label="جستجوی سریع منو"
        startIcon={<SearchIcon aria-hidden="true" className="size-4" />}
        clearable
        clearLabel="پاک کردن جستجو"
        onClear={() => setNavQuery("")}
      />

      <nav
        aria-label={t("navigation.main")}
        className="mt-4 flex flex-col gap-block"
      >
        {filteredGroups.length === 0 ? (
          <p className="px-3 py-4 text-center text-footnote text-muted-foreground">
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
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    shape="rounded"
                    className="w-full justify-between"
                    onClick={() => toggleSection(sectionKey)}
                    aria-expanded={!isCollapsed}
                  >
                    {t(group.sectionKey, { defaultValue: group.sectionKey })}
                    <ChevronDownIcon
                      aria-hidden="true"
                      className={cn(
                        "transition-transform duration-(--duration-press) motion-reduce:transition-none",
                        isCollapsed && "rotate-90 ltr:-rotate-90",
                      )}
                    />
                  </Button>
                )}
                {!isCollapsed && (
                  <div className="space-y-1">
                    {group.items.map(({ path, label, icon: Icon, hue }) => (
                      <NavLink
                        key={path}
                        to={path}
                        onClick={() => onNavigate?.()}
                        {...iconAnimationProps()}
                        className="flex min-h-touch pressable items-center gap-3 rounded-control px-2 text-body text-muted-foreground focus-ring aria-[current=page]:bg-foreground/8 aria-[current=page]:font-semibold aria-[current=page]:text-foreground hover-capable:hover:bg-foreground/5 hover-capable:hover:text-foreground"
                      >
                        <IconWell size="sm" hue={hue ?? group.hue}>
                          <Icon />
                        </IconWell>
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
          shape="rounded"
          className="w-full justify-start hover-capable:hover:text-destructive"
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
    <div dir="rtl" className="min-h-dvh bg-background text-foreground lg:flex">
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 glass px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-3 lg:hidden">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <IconWell size="sm" tone="primary">
            <ShieldCheckIcon />
          </IconWell>
          <span className="truncate text-body font-bold">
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
          className="shrink-0"
          onClick={() => setOpen(!open)}
        >
          {open ? <XIcon /> : <MenuIcon />}
        </Button>
      </header>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          id="admin-mobile-sidebar"
          side="inline-start"
          closeLabel="بستن منو"
          className="w-[min(85vw,18rem)] p-4 lg:hidden"
        >
          <SheetTitle className="sr-only">{t("navigation.main")}</SheetTitle>
          <SheetDescription className="sr-only">
            {t("overview.brand")}
          </SheetDescription>
          <div className="flex min-h-full flex-col pt-10">
            {sidebarBody(() => setOpen(false))}
          </div>
        </SheetContent>
      </Sheet>

      <aside
        id="admin-sidebar"
        className="sticky top-0 hidden h-dvh w-68 shrink-0 [scrollbar-width:thin] flex-col overflow-y-auto overscroll-contain border-e border-border bg-card p-4 lg:flex"
      >
        {sidebarBody()}
      </aside>
      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
}
