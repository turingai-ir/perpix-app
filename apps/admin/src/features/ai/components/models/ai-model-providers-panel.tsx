import { useMemo, useState } from "react";
import {
  LayersIcon,
  PlugIcon,
  CirclePlusIcon,
  RotateCcwIcon,
  CheckIcon,
} from "@animateicons/react/lucide";
import { SortableOrderList } from "@/components/custom/sortable-order-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppTranslate } from "@/hooks";
import { useAiModelActions } from "../../hooks/use-ai-model-actions";
import type {
  AiRegistryModelProviderLinkDetail,
  ProvidersRow,
} from "../../model/types";
import type { LlmLinkPrices } from "../../hooks/use-llm-link-prices";
import {
  protocolForOwner,
  type officialRatesFromMeta,
} from "../../model/llm-pricing";
import { AiModelProviderLinkDialog } from "./ai-model-provider-link-dialog";
import { AiLinkLlmPricingDialog } from "./ai-link-llm-pricing-dialog";
import { AiModelProviderRow } from "./ai-model-provider-row";

interface AiModelProvidersPanelProps {
  modelUuid: string;
  modelName: string;
  modelOwner: string;
  isLlm: boolean;
  prices: LlmLinkPrices | undefined;
  officialPricing?: ReturnType<typeof officialRatesFromMeta>;
  onPricesChanged: () => void;
  links: readonly AiRegistryModelProviderLinkDetail[];
  providers: readonly ProvidersRow[];
  onChanged: () => void;
}

type LinkWithProvider = AiRegistryModelProviderLinkDetail & {
  provider_uuid: string;
};

const hasProvider = (
  link: AiRegistryModelProviderLinkDetail,
): link is LinkWithProvider => Boolean(link.provider_uuid);

/** Providers of a model, highest priority first, with add / edit / reorder. */
export function AiModelProvidersPanel({
  modelUuid,
  modelName,
  modelOwner,
  isLlm,
  prices,
  officialPricing,
  onPricesChanged,
  links,
  providers,
  onChanged,
}: AiModelProvidersPanelProps) {
  const { t } = useAppTranslate();
  const { updateProviderLink, reorderProviders, isReorderingProviders } =
    useAiModelActions();

  // Draft order while the admin rearranges providers before saving.
  const [draftOrder, setDraftOrder] = useState<string[] | null>(null);
  const [dialog, setDialog] = useState<{
    key: string;
    link: AiRegistryModelProviderLinkDetail | null;
  } | null>(null);
  const [togglingUuid, setTogglingUuid] = useState<string | null>(null);
  const [pricingFor, setPricingFor] = useState<LinkWithProvider | null>(null);

  const providerByUuid = useMemo(
    () => new Map(providers.map((p) => [p.uuid, p])),
    [providers],
  );

  const sortedLinks = useMemo(
    () => links.filter(hasProvider).sort((a, b) => b.priority - a.priority),
    [links],
  );

  const orderedLinks = useMemo(() => {
    if (!draftOrder) return sortedLinks;
    const byUuid = new Map(sortedLinks.map((l) => [l.provider_uuid, l]));
    return draftOrder.flatMap((uuid) => byUuid.get(uuid) ?? []);
  }, [draftOrder, sortedLinks]);

  const orderedUuids = orderedLinks.map((l) => l.provider_uuid);
  const linkedUuids = new Set(orderedUuids);
  const availableProviders = providers.filter((p) => !linkedUuids.has(p.uuid));
  const hasOrderChanges =
    draftOrder !== null &&
    draftOrder.join(",") !== sortedLinks.map((l) => l.provider_uuid).join(",");

  const saveOrder = async () => {
    if (!hasOrderChanges || !draftOrder) return;
    try {
      await reorderProviders(modelUuid, draftOrder);
      setDraftOrder(null);
      onChanged();
    } catch {
      // toast handled in hook
    }
  };

  const toggleActive = async (link: LinkWithProvider) => {
    setTogglingUuid(link.provider_uuid);
    try {
      await updateProviderLink(modelUuid, link.provider_uuid, {
        is_active: !link.is_active,
      });
      onChanged();
    } catch {
      // toast handled in hook
    } finally {
      setTogglingUuid(null);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <LayersIcon className="size-4 text-primary" />
            {t("features.ai.models.providersTitle", {
              defaultValue: "ارائه‌دهندگان مدل",
            })}
            <Badge variant="muted">{orderedLinks.length}</Badge>
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            {isLlm
              ? "درخواست به بالاترین ردیفِ فعال و قیمت‌دار می‌رود و اگر خطا داد سراغ بعدی می‌رود."
              : "برای هر حالت، درخواست به بالاترین ردیفی می‌رود که هم فعال باشد و هم آن حالت در «حالت‌های Workflow»ش روشن باشد. اتصالی که حالتش خاموش است در اولویت‌بندی نادیده گرفته می‌شود و اگر هیچ اتصالی روشن نباشد، درخواست رد می‌شود."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {hasOrderChanges && (
            <>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5"
                disabled={isReorderingProviders}
                onClick={() => setDraftOrder(null)}
              >
                <RotateCcwIcon className="size-3.5" />
                لغو تغییر ترتیب
              </Button>
              <Button
                size="sm"
                className="gap-1.5"
                disabled={isReorderingProviders}
                onClick={() => void saveOrder()}
              >
                <CheckIcon className="size-3.5" />
                {isReorderingProviders ? "در حال ذخیره..." : "ذخیره اولویت‌ها"}
              </Button>
            </>
          )}
          <Button
            size="sm"
            variant={hasOrderChanges ? "outline" : "default"}
            className="gap-1.5"
            onClick={() => setDialog({ key: "add", link: null })}
          >
            <CirclePlusIcon className="size-3.5" />
            افزودن ارائه‌دهنده
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {orderedLinks.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-10 text-sm text-muted-foreground">
            <PlugIcon className="size-6" />
            این مدل هنوز به هیچ ارائه‌دهنده‌ای متصل نیست.
          </div>
        ) : (
          <SortableOrderList
            items={orderedLinks}
            keyExtractor={(link) => link.provider_uuid}
            disabled={isReorderingProviders}
            onChange={(next) =>
              setDraftOrder(next.map((link) => link.provider_uuid))
            }
            renderItem={(link, index) => (
              <AiModelProviderRow
                link={link}
                provider={providerByUuid.get(link.provider_uuid)}
                rank={index + 1}
                isLlm={isLlm}
                pricing={
                  link.ai_provider_id == null
                    ? undefined
                    : prices?.get(link.ai_provider_id)
                }
                officialPricing={officialPricing}
                isToggling={togglingUuid === link.provider_uuid}
                onEdit={() => setDialog({ key: link.provider_uuid, link })}
                onPricing={() => setPricingFor(link)}
                onToggle={() => void toggleActive(link)}
              />
            )}
          />
        )}
      </CardContent>

      {pricingFor?.ai_model_id != null && pricingFor.ai_provider_id != null && (
        <AiLinkLlmPricingDialog
          aiModelId={pricingFor.ai_model_id}
          aiProviderId={pricingFor.ai_provider_id}
          providerName={
            providerByUuid.get(pricingFor.provider_uuid)?.display_name ||
            providerByUuid.get(pricingFor.provider_uuid)?.name ||
            ""
          }
          defaultProtocol={protocolForOwner(modelOwner)}
          onClose={() => {
            setPricingFor(null);
            onPricesChanged();
          }}
        />
      )}

      {dialog && (
        <AiModelProviderLinkDialog
          key={dialog.key}
          open
          onOpenChange={(open) => !open && setDialog(null)}
          modelUuid={modelUuid}
          modelName={modelName}
          isLlm={isLlm}
          link={dialog.link}
          availableProviders={availableProviders}
          orderedProviderUuids={orderedUuids}
          onSuccess={onChanged}
        />
      )}
    </Card>
  );
}
