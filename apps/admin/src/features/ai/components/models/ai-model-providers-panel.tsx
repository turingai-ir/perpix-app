import { useMemo, useState } from "react";
import {
  LayersIcon,
  PencilIcon,
  PlugIcon,
  CirclePlusIcon,
  PowerIcon,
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
import { switchedOffModes } from "../../model/link-modes";
import { AiModelProviderLinkDialog } from "./ai-model-provider-link-dialog";
import { AiLinkLlmPricingDialog } from "./ai-link-llm-pricing-dialog";

interface AiModelProvidersPanelProps {
  modelUuid: string;
  modelName: string;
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
  const [pricingFor, setPricingFor] = useState<{
    aiModelId: number;
    aiProviderId: number;
  } | null>(null);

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
    draftOrder.join(",") !==
      sortedLinks.map((l) => l.provider_uuid).join(",");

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
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <LayersIcon className="size-4 text-primary" />
            {t("features.ai.models.providersTitle", {
              defaultValue: "ارائه‌دهندگان مدل",
            })}
            <Badge variant="muted">{orderedLinks.length}</Badge>
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            برای هر حالت، درخواست به بالاترین ردیفی می‌رود که هم فعال باشد و هم آن
            حالت در «حالت‌های Workflow»ش روشن باشد. اتصالی که حالتش خاموش است در
            اولویت‌بندی نادیده گرفته می‌شود و اگر هیچ اتصالی روشن نباشد، درخواست
            رد می‌شود.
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
            renderItem={(link, index) => {
              const provider = providerByUuid.get(link.provider_uuid);
              const isToggling = togglingUuid === link.provider_uuid;
              return (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {provider?.display_name ||
                          provider?.name ||
                          link.provider_uuid.slice(0, 8)}
                      </span>
                      {provider?.display_name && (
                        <code className="font-mono text-[11px] text-muted-foreground">
                          {provider.name}
                        </code>
                      )}
                      <Badge variant={link.is_active ? "success" : "muted"}>
                        {link.is_active ? "فعال" : "غیرفعال"}
                      </Badge>
                      {index === 0 &&
                        link.is_active &&
                        (link.workflow_modes ?? []).length > 0 && (
                          <Badge variant="default">اولویت اول</Badge>
                        )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                      <span>اولویت: {(index + 1).toLocaleString("fa-IR")}</span>
                      {Array.from(link.workflow_modes ?? []).map((mode) => (
                        <Badge
                          key={mode}
                          variant="outline"
                          className="px-1.5 py-0 text-[10px]"
                        >
                          {mode}
                        </Badge>
                      ))}
                      {link.is_active &&
                        switchedOffModes(link).map((mode) => (
                          <Badge
                            key={`off-${mode}`}
                            variant="warning"
                            className="px-1.5 py-0 text-[10px]"
                            title="این حالت روشن نیست؛ درخواست برای آن به این اتصال نمی‌رسد."
                          >
                            خاموش: {mode}
                          </Badge>
                        ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1"
                      onClick={() =>
                        setDialog({ key: link.provider_uuid, link })
                      }
                    >
                      <PencilIcon className="size-3.5" />
                      ویرایش
                    </Button>
                    {link.ai_model_id != null && link.ai_provider_id != null && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setPricingFor({
                            aiModelId: link.ai_model_id!,
                            aiProviderId: link.ai_provider_id!,
                          })
                        }
                      >
                        قیمت LLM
                      </Button>
                    )}
                    <Button
                      variant={link.is_active ? "ghost" : "outline"}
                      size="sm"
                      className="gap-1"
                      disabled={isToggling}
                      onClick={() => void toggleActive(link)}
                    >
                      <PowerIcon className="size-3.5" />
                      {link.is_active ? "غیرفعال‌سازی" : "فعال‌سازی"}
                    </Button>
                  </div>
                </div>
              );
            }}
          />
        )}
      </CardContent>

      {pricingFor && (
        <AiLinkLlmPricingDialog
          {...pricingFor}
          onClose={() => setPricingFor(null)}
        />
      )}

      {dialog && (
        <AiModelProviderLinkDialog
          key={dialog.key}
          open
          onOpenChange={(open) => !open && setDialog(null)}
          modelUuid={modelUuid}
          modelName={modelName}
          link={dialog.link}
          availableProviders={availableProviders}
          orderedProviderUuids={orderedUuids}
          onSuccess={onChanged}
        />
      )}
    </Card>
  );
}
