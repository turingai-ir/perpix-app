import { AREA_HUES } from "@/lib/area-hues";
import { useState } from "react";
import { useParams } from "react-router";
import { SquarePenIcon, BoxesIcon } from "@animateicons/react/lucide";
import { DetailPageLayout } from "@/components/custom/detail-page-layout";
import { CopyableUuid } from "@/components/custom/copyable-uuid";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@perpix/ui/components/card";
import { useAppTranslate } from "@/hooks";
import { UsdmicroAmount } from "@/components/custom/usdmicro-amount";
import { APP_ROUTES_KEY } from "@/router/routes";
import type { AiRegistryModelProviderLinkDetail } from "../../model/types";
import { useAiModelDetail } from "../../hooks/use-ai-model-detail";
import { useAiProvidersList } from "../../hooks/use-ai-providers-list";
import { useLlmLinkPrices } from "../../hooks/use-llm-link-prices";
import { isLlmModel, servesMedia } from "../../model/model-kind";
import { officialRatesFromMeta, usdPerMillion } from "../../model/llm-pricing";
import { AiModelFormDialog } from "./ai-model-form-dialog";
import { AiModelProvidersPanel } from "./ai-model-providers-panel";
import { AiModelChecklistCard } from "./ai-model-checklist-card";
import { modelChecklist } from "../../model/model-checklist";

export function AiModelDetailPage() {
  const { t } = useAppTranslate();
  const { modelUuid = "" } = useParams<{ modelUuid: string }>();
  const [isEditOpen, setIsEditOpen] = useState(false);

  const { model, isLoading, error, refetch } = useAiModelDetail(modelUuid);
  const { providers } = useAiProvidersList({ limit: 50 });

  // The query type mangles nested readonly arrays; the shape is the schema's.
  const links = Array.from(
    model?.provider_links ?? [],
  ) as unknown as AiRegistryModelProviderLinkDetail[];
  // Media models have no token prices, so their prices are never asked for.
  const { prices, reload: reloadPrices } = useLlmLinkPrices(
    servesMedia(links) ? null : (links[0]?.ai_model_id ?? null),
    links.length,
  );
  const isLlm =
    model !== undefined &&
    model !== null &&
    isLlmModel(
      {
        supported_outputs: Array.from(model.supported_outputs),
        modes_supported: model.modes_supported,
      },
      links,
      Array.from(prices?.values() ?? []).some((price) => price !== null),
    );

  const checklist =
    model &&
    modelChecklist({
      isActive: model.is_active,
      isLlm,
      minCost: model.min_cost ?? null,
      links: links.map((link) => ({
        isActive: link.is_active,
        providerUuid: link.provider_uuid ?? "",
      })),
      unavailableProviders: new Set(
        providers
          .filter((provider) => provider.unavailable_reason)
          .map((provider) => provider.uuid),
      ),
      hasLlmPrice: prices
        ? Array.from(prices.values()).some((price) => price !== null)
        : undefined,
    });

  const title = model?.display_name || model?.name || "";

  return (
    <DetailPageLayout
      icon={<BoxesIcon />}
      hue={AREA_HUES.ai}
      breadcrumbs={[
        { label: t("overview.admin", { defaultValue: "پنل مدیریت" }) },
        {
          label: t("features.ai.models.pageTitle", {
            defaultValue: "مدل‌های هوش مصنوعی",
          }),
          href: APP_ROUTES_KEY.ai.models.path,
        },
        { label: title || modelUuid.slice(0, 8) },
      ]}
      backHref={APP_ROUTES_KEY.ai.models.path}
      backLabel="بازگشت به مدل‌ها"
      title={title}
      subtitle={
        model && (
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <code className="font-mono text-footnote" dir="ltr">
              {model.name}
            </code>
            <CopyableUuid value={model.uuid} full className="text-footnote" />
          </span>
        )
      }
      badges={
        model && (
          <>
            <Badge size="sm" variant={model.is_active ? "success" : "default"}>
              {model.is_active ? "فعال" : "غیرفعال"}
            </Badge>
            <Badge size="sm" variant="outline">
              {model.model_owner}
            </Badge>
          </>
        )
      }
      actions={
        model && (
          <Button
            variant="outline"
            size="sm"

            onClick={() => setIsEditOpen(true)}
          >
            <SquarePenIcon className="size-4" />
            ویرایش مدل
          </Button>
        )
      }
      isLoading={isLoading}
      isError={Boolean(error)}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {model && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>مشخصات مدل</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 text-body sm:grid-cols-2 lg:grid-cols-4">
              <Field label="ورودی‌ها">
                <BadgeList items={Array.from(model.supported_inputs)} />
              </Field>
              <Field label="خروجی‌ها">
                <BadgeList items={Array.from(model.supported_outputs)} />
              </Field>
              <Field label="نوع تنظیمات">
                <Badge size="sm" variant="outline">
                  {isLlm ? "متنی (LLM)" : "رسانه (عکس، ویدیو، صدا)"}
                </Badge>
              </Field>
              {!isLlm && (
                <Field label="دامنه هزینه">
                  <span className="flex flex-col gap-1 text-footnote">
                    <span>
                      از <UsdmicroAmount value={model.min_cost} hint="inline" />
                    </span>
                    <span>
                      تا <UsdmicroAmount value={model.max_cost} hint="inline" />
                    </span>
                  </span>
                </Field>
              )}
              {isLlm && <OfficialPriceField meta={model.meta} />}
              <Field label="برچسب‌ها">
                <BadgeList items={Array.from(model.tags)} />
              </Field>
              {model.description && (
                <div className="sm:col-span-2 lg:col-span-4">
                  <Field label="توضیحات">
                    <p className="text-footnote leading-6 text-muted-foreground">
                      {model.description}
                    </p>
                  </Field>
                </div>
              )}
            </CardContent>
          </Card>

          {checklist && <AiModelChecklistCard items={checklist} />}

          <AiModelProvidersPanel
            modelUuid={model.uuid}
            modelName={model.name}
            modelOwner={model.model_owner}
            isLlm={isLlm}
            prices={prices}
            officialPricing={officialRatesFromMeta(model.meta)}
            onPricesChanged={reloadPrices}
            links={links}
            providers={providers}
            onChanged={() => void refetch()}
          />

          <AiModelFormDialog
            key={model.updated_at}
            open={isEditOpen}
            onOpenChange={setIsEditOpen}
            initialModel={model}
            onSuccess={() => void refetch()}
          />
        </div>
      )}
    </DetailPageLayout>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <span className="block text-caption font-semibold text-muted-foreground">
        {label}
      </span>
      {children}
    </div>
  );
}

function OfficialPriceField({ meta }: { meta: Record<string, unknown> }) {
  const official = officialRatesFromMeta(meta);
  if (!official) {
    return null;
  }
  return (
    <Field label="قیمت رسمی شرکت سازنده (1M)">
      <span className="font-mono text-footnote tabular-nums" dir="ltr">
        {usdPerMillion(official.input)} in / {usdPerMillion(official.output)}{" "}
        out
      </span>
    </Field>
  );
}

function BadgeList({ items }: { items: readonly string[] }) {
  if (items.length === 0)
    return <span className="text-muted-foreground">-</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {items.map((item) => (
        <Badge size="sm" key={item} variant="subtle">
          {item}
        </Badge>
      ))}
    </div>
  );
}
