import { ModelOwnerLogo } from "@perpix/ui/components/model-owner-logo";
import { useMemo } from "react";
import { Link, generatePath } from "react-router";
import {
  CircleCheckIcon,
  CircleXIcon,
  LinkIcon,
  PowerIcon,
  SquarePenIcon,
} from "@animateicons/react/lucide";
import type { AiModelsRowItem } from "../../hooks/use-ai-models-list";
import { AiModelReadinessBadge } from "./ai-model-readiness-badge";
import { APP_ROUTES_KEY } from "@/router/routes";
import type { DataTableColumn } from "@/components/custom/data-table";
import { CopyableUuid } from "@/components/custom/copyable-uuid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAppTranslate } from "@/hooks";
import {
  USDMICRO_UNIT_LABEL,
  formatTokensFromUsdmicro,
  formatUsdmicro,
  tokenHint,
} from "@/utils/usdmicro";
import { pinnedEndColumn } from "@/lib/table";

const modelDetailPath = (modelUuid: string) =>
  generatePath(APP_ROUTES_KEY.ai.modelDetail.path, { modelUuid });

interface ColumnActions {
  onEdit: (model: AiModelsRowItem) => void;
  onToggleActive: (model: AiModelsRowItem) => void;
  isUpdating: boolean;
}

export function useAiModelsColumns({
  onEdit,
  onToggleActive,
  isUpdating,
}: ColumnActions): DataTableColumn<AiModelsRowItem>[] {
  const { t } = useAppTranslate();
  return useMemo<DataTableColumn<AiModelsRowItem>[]>(
    () => [
      {
        id: "name",
        header: t("features.ai.models.columns.name", {
          defaultValue: "نام و عنوان مدل",
        }),
        cell: (item) => (
          <div className="flex items-center gap-2.5">
            <ModelOwnerLogo
              owner={item.model_owner}
              fallbackSrc={item.icon_url}
              className="size-7"
            />
            <div className="space-y-0.5">
              <Link
                to={modelDetailPath(item.uuid)}
                className="block text-xs font-bold text-foreground hover:text-primary hover:underline"
              >
                {item.display_name || item.name}
              </Link>
              <code className="block font-mono text-caption text-muted-foreground">
                {item.name}
              </code>
              <CopyableUuid value={item.uuid} />
            </div>
          </div>
        ),
      },
      {
        id: "kind",
        header: "نوع",
        cell: (item) => (
          <Badge variant={item.is_llm ? "default" : "outline"}>
            {item.is_llm ? "LLM" : "رسانه"}
          </Badge>
        ),
      },
      {
        id: "supported_types",
        header: t("features.ai.models.columns.types", {
          defaultValue: "ورودی / خروجی",
        }),
        cell: (item) => (
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap gap-1">
              <span className="text-caption text-muted-foreground">In:</span>
              {Array.from(item.supported_inputs || []).map((inp, idx) => (
                <Badge
                  key={idx}
                  variant="outline"
                  className="px-1 py-0 text-caption"
                >
                  {inp}
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-1">
              <span className="text-caption text-muted-foreground">Out:</span>
              {Array.from(item.supported_outputs || []).map((out, idx) => (
                <Badge
                  key={idx}
                  variant="secondary"
                  className="px-1 py-0 text-caption"
                >
                  {out}
                </Badge>
              ))}
            </div>
          </div>
        ),
      },
      {
        id: "cost_range",
        header: t("features.ai.models.columns.costRange", {
          defaultValue: "دامنه هزینه",
        }),
        cell: (item) =>
          item.min_cost != null && item.max_cost != null ? (
            <div
              className="flex flex-col gap-0.5 text-xs tabular-nums"
              title={`${tokenHint(item.min_cost)} تا ${formatTokensFromUsdmicro(item.max_cost)} توکن`}
            >
              <span>
                {formatUsdmicro(item.min_cost)} تا{" "}
                {formatUsdmicro(item.max_cost)}{" "}
                <span className="text-muted-foreground">
                  {USDMICRO_UNIT_LABEL}
                </span>
              </span>
              <span className="text-caption text-muted-foreground">
                ≈ {formatTokensFromUsdmicro(item.min_cost)} تا{" "}
                {formatTokensFromUsdmicro(item.max_cost)} توکن
              </span>
            </div>
          ) : (
            "-"
          ),
      },
      {
        id: "readiness",
        header: "آمادگی فروش",
        cell: (item) => (
          <div className="flex flex-col gap-1 text-xs">
            <AiModelReadinessBadge row={item} />
            <span className="text-muted-foreground">
              ارائه‌دهندهٔ فعال:{" "}
              {item.available_provider_count != null &&
              item.active_provider_count != null
                ? `${item.available_provider_count.toLocaleString("fa-IR")} از ${item.active_provider_count.toLocaleString("fa-IR")}`
                : "—"}
            </span>
          </div>
        ),
      },
      {
        id: "status",
        header: t("features.ai.models.columns.status", {
          defaultValue: "وضعیت",
        }),
        cell: (item) => {
          const isActive = item.is_active;
          return isActive ? (
            <Badge
              variant="default"
              className="gap-1 bg-emerald-600 text-white"
            >
              <CircleCheckIcon className="size-3" />
              فعال
            </Badge>
          ) : (
            <Badge variant="secondary" className="gap-1">
              <CircleXIcon className="size-3" />
              غیرفعال
            </Badge>
          );
        },
      },
      {
        id: "actions",
        ...pinnedEndColumn(),
        header: "",
        cell: (item) => {
          const isActive = item.is_active;
          return (
            <div className="flex items-center justify-end gap-1.5">
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1 text-xs"
                nativeButton={false}
                render={<Link to={modelDetailPath(item.uuid)} />}
              >
                <LinkIcon className="size-3.5" />
                ارائه‌دهندگان
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1 text-xs"
                onClick={() => onEdit(item)}
              >
                <SquarePenIcon className="size-3.5" />
                ویرایش
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                disabled={isUpdating}
                onClick={() => void onToggleActive(item)}
                aria-label={isActive ? "غیرفعال‌سازی" : "فعال‌سازی"}
                title={isActive ? "غیرفعال‌سازی" : "فعال‌سازی"}
              >
                <PowerIcon className="size-3.5" />
              </Button>
            </div>
          );
        },
      },
    ],
    [onEdit, onToggleActive, isUpdating, t],
  );
}
