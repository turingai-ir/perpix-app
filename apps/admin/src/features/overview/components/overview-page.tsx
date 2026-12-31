import { AREA_HUES } from "@/lib/area-hues";
import { IconWell } from "@perpix/ui/components/icon-well";
import { Badge } from "@perpix/ui/components/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@perpix/ui/components/table";
import {
  ActivityIcon,
  ArrowUpLeftIcon,
  CreditCardIcon,
  LayersIcon,
  LayoutDashboardIcon,
  RefreshCwIcon,
  UsersIcon,
  FilesIcon,
  ShieldIcon,
} from "@animateicons/react/lucide";
import { Link } from "react-router";
import { useOverview } from "../hooks/use-overview";
import { listLink } from "../../../utils/list-link";
import { FunnelSnapshot } from "./funnel-snapshot";
import { ReportPanel } from "./report-panel";
import type { components } from "@/services/api/api";
import { useAppTranslate } from "@/hooks";
import { PageHeader } from "@perpix/ui/components/page-header";
import { SelectField } from "@perpix/ui/components/select";
import { Button } from "@perpix/ui/components/button";

const number = (value: number) => new Intl.NumberFormat("fa-IR").format(value);
const date = (value: string) => {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? value
    : new Intl.DateTimeFormat("fa-IR", {
        month: "short",
        day: "numeric",
      }).format(parsed);
};

export function OverviewPage() {
  const { t } = useAppTranslate();
  const data = useOverview();
  const cards = [
    {
      key: "users",
      icon: UsersIcon,
      query: data.users,
      hue: AREA_HUES.users,
      href: "/users",
    },
    {
      key: "payments",
      icon: CreditCardIcon,
      query: data.payments,
      hue: AREA_HUES.finance,
      href: listLink("/finance/payments", data.range),
    },
    {
      key: "tasks",
      icon: ActivityIcon,
      query: data.tasks,
      hue: AREA_HUES.ai,
      href: "/ai/tasks",
    },
    {
      key: "subscriptions",
      icon: LayersIcon,
      query: data.subscriptions,
      hue: AREA_HUES.finance,
      href: "/subscriptions",
    },
    {
      key: "files",
      icon: FilesIcon,
      query: data.files,
      hue: AREA_HUES.files,
      href: "/files",
    },
    {
      key: "sessions",
      icon: ShieldIcon,
      query: data.sessions,
      hue: undefined,
      href: "/auth/sessions",
    },
  ] as const;
  const daily = Array.from(data.daily.data?.items ?? []).sort((a, b) =>
    a.key.localeCompare(b.key),
  );
  const maximum = Math.max(1, ...daily.map((item) => item.count));
  const statuses = Array.from(data.statuses.data?.items ?? []);
  const total = statuses.reduce((sum, item) => sum + item.count, 0);
  return (
    <div>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
        <PageHeader
          title={t("overview.title")}
          icon={<LayoutDashboardIcon />}
          description={t("overview.description")}
          actions={
            <>
              <label id="overview-period-label" className="sr-only">
                {t("overview.period")}
              </label>
              <SelectField
                aria-labelledby="overview-period-label"
                value={String(data.days)}
                onValueChange={(val) => {
                  if (val) data.setDays(Number(val));
                }}
                options={[7, 30, 90].map((days) => ({
                  value: String(days),
                  label: t("overview.days", { count: days }),
                }))}
                className="w-36"

                popupVariant="flat"
              />
              <Button
                variant="outline"

                disabled={data.fetching}
                onClick={data.refresh}
              >
                <RefreshCwIcon
                  aria-hidden="true"
                  className={data.fetching ? "animate-spin" : ""}
                />
                {t("overview.refresh")}
              </Button>
            </>
          }
        />
        <FunnelSnapshot
          range={data.range}
          usersCount={data.users.data?.total_count ?? 0}
          usersLoading={data.users.isPending}
          usersError={data.users.isError}
          paymentsCount={data.payments.data?.total_count ?? 0}
          paymentsLoading={data.payments.isPending}
          paymentsError={data.payments.isError}
          paymentStatuses={Array.from(data.paymentStatuses.data?.items ?? [])}
          paymentStatusesLoading={data.paymentStatuses.isPending}
          paymentStatusesError={data.paymentStatuses.isError}
          planBreakdown={Array.from(data.planBreakdown.data?.items ?? [])}
          llmUsage={
            data.llmUsage.data as
              | components["schemas"]["UsageReport"]
              | undefined
          }
          llmUsageLoading={data.llmUsage.isPending}
          llmUsageError={data.llmUsage.isError}
          transcriptReport={data.transcriptReport.data}
          transcriptReportLoading={data.transcriptReport.isPending}
          transcriptReportError={data.transcriptReport.isError}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ key, icon: Icon, query, hue, href }) => {
            const content = (
              <>
                <div className="mb-6 flex items-center justify-between">
                  <IconWell hue={hue}>
                    <Icon />
                  </IconWell>
                  <ArrowUpLeftIcon
                    aria-hidden="true"
                    className="size-4 text-muted-foreground transition-transform ltr:group-hover:translate-x-0.5 ltr:group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5 rtl:group-hover:-translate-y-0.5"
                  />
                </div>
                <p className="text-body text-muted-foreground">
                  {t(`overview.${key}`)}
                </p>
                <p className="mt-3 text-title-1 font-bold tabular-nums">
                  {query.isPending
                    ? "…"
                    : query.isError
                      ? "—"
                      : number(query.data?.total_count ?? 0)}
                </p>
                <p className="mt-3 text-footnote text-muted-foreground">
                  {t(query.isError ? "overview.error" : "overview.inPeriod")}
                </p>
              </>
            );

            if (href) {
              return (
                <Link
                  key={key}
                  to={href}
                  className="group pressable rounded-card glass-flat p-5 focus-ring hover-capable:hover:shadow-overlay"
                >
                  {content}
                </Link>
              );
            }

            return (
              <section key={key} className="rounded-card glass-flat p-5">
                {content}
              </section>
            );
          })}
        </div>
        <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
          <ReportPanel
            title={t("overview.daily")}
            pending={data.daily.isPending}
            error={data.daily.isError}
            empty={!daily.length}
            retry={() => {
              void data.daily.refetch();
            }}
          >
            <p className="mb-5 text-footnote text-muted-foreground">
              {t("overview.dailyHint")}
            </p>
            <div
              className="admin-scroll-x flex h-52 items-end gap-2 overflow-x-auto overscroll-x-contain border-b pb-2"
              dir="ltr"
            >
              {daily.map((item) => (
                <div
                  key={item.key}
                  className="flex h-full min-w-9 flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="text-footnote text-muted-foreground">
                    {number(item.count)}
                  </span>
                  <div
                    title={`${date(item.key)}: ${number(item.count)}`}
                    className="w-full max-w-12 rounded-t-control bg-primary/80"
                    style={{
                      height: `${Math.max(2, (item.count / maximum) * 145)}px`,
                    }}
                  />
                  <span className="text-caption whitespace-nowrap text-muted-foreground">
                    {date(item.key)}
                  </span>
                </div>
              ))}
            </div>
          </ReportPanel>
          <ReportPanel
            title={t("overview.statuses")}
            pending={data.statuses.isPending}
            error={data.statuses.isError}
            empty={!statuses.length}
            retry={() => {
              void data.statuses.refetch();
            }}
          >
            <div className="space-y-5">
              {statuses.map((item, index) => (
                <Link
                  key={item.key}
                  to={listLink("/ai/gateway-requests", {
                    status: item.key,
                    ...data.range,
                  })}
                  className="block rounded-control focus-ring"
                >
                  <div className="mb-2 flex justify-between text-body">
                    <span>
                      {t(`overview.statusLabels.${item.key}`, {
                        defaultValue: item.key,
                      })}
                    </span>
                    <span className="font-medium">{number(item.count)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className={
                        [
                          "bg-primary",
                          "bg-success",
                          "bg-warning",
                          "bg-destructive",
                        ][index % 4]
                      }
                      style={{
                        width: `${total ? (item.count / total) * 100 : 0}%`,
                        height: "100%",
                      }}
                    />
                  </div>
                </Link>
              ))}
            </div>
          </ReportPanel>
        </div>
        <ReportPanel
          title={t("overview.recent")}
          pending={data.payments.isPending}
          error={data.payments.isError}
          empty={!data.payments.data?.items.length}
          retry={() => {
            void data.payments.refetch();
          }}
        >
          <Table variant="plain">
            <TableHeader>
              <TableRow>
                {(["id", "type", "amount", "status", "date"] as const).map(
                  (key) => (
                    <TableHead key={key}>{t(`overview.${key}`)}</TableHead>
                  ),
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from(data.payments.data?.items ?? []).map((payment) => (
                <TableRow key={payment.uuid}>
                  <TableCell className="font-mono" title={payment.uuid}>
                    {payment.uuid.slice(0, 8)}
                  </TableCell>
                  <TableCell>
                    {t(`overview.targetLabels.${payment.target_type}`, {
                      defaultValue: payment.target_type,
                    })}
                  </TableCell>
                  <TableCell numeric>
                    {number(payment.total_irr)}{" "}
                    <span className="text-footnote text-muted-foreground">
                      {t("overview.rial")}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="default" size="sm">
                      {t(`overview.statusLabels.${payment.financial_status}`, {
                        defaultValue: payment.financial_status,
                      })}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {date(payment.created_at)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ReportPanel>
        <p className="text-center text-footnote text-muted-foreground">
          {t("overview.footer")}
        </p>
      </div>
    </div>
  );
}
