import { PencilIcon, PowerIcon } from "@animateicons/react/lucide";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { switchedOffModes } from "../../model/link-modes";
import {
  savingsPercent,
  usdPerMillion,
  type LlmLinkPricing,
  type officialRatesFromMeta,
} from "../../model/llm-pricing";
import type {
  AiRegistryModelProviderLinkDetail,
  ProvidersRow,
} from "../../model/types";

interface AiModelProviderRowProps {
  link: AiRegistryModelProviderLinkDetail & { provider_uuid: string };
  provider: ProvidersRow | undefined;
  rank: number;
  isLlm: boolean;
  /** LLM only: `null` when the link has no price, `undefined` while unknown. */
  pricing: LlmLinkPricing | null | undefined;
  officialPricing?: ReturnType<typeof officialRatesFromMeta>;
  isToggling: boolean;
  onEdit: () => void;
  onPricing: () => void;
  onToggle: () => void;
}

function LlmSummary({
  pricing,
  officialPricing,
}: {
  pricing: LlmLinkPricing | null;
  officialPricing?: ReturnType<typeof officialRatesFromMeta>;
}) {
  if (!pricing) {
    return <Badge variant="warning">قیمت ندارد؛ فروخته نمی‌شود</Badge>;
  }
  const discount = savingsPercent(pricing.customer, officialPricing);
  return (
    <>
      <code className="font-mono" dir="ltr">
        {pricing.upstream_model}
      </code>
      <span>
        {pricing.protocol === "anthropic_messages" ? "Anthropic" : "OpenAI"}
      </span>
      <span>
        ورودی <bdi dir="ltr">{usdPerMillion(pricing.customer.input)}</bdi> ·
        خروجی <bdi dir="ltr">{usdPerMillion(pricing.customer.output)}</bdi> برای
        هر ۱ میلیون توکن
      </span>
      {discount != null && (
        <Badge variant="success" className="px-1.5 py-0 text-caption">
          {discount.toLocaleString("fa-IR")}٪ ارزان‌تر از رسمی
        </Badge>
      )}
    </>
  );
}

function MediaModes({ link }: Pick<AiModelProviderRowProps, "link">) {
  return (
    <>
      {Array.from(link.workflow_modes ?? []).map((mode) => (
        <Badge key={mode} variant="outline" className="px-1.5 py-0 text-caption">
          {mode}
        </Badge>
      ))}
      {link.is_active &&
        switchedOffModes(link).map((mode) => (
          <Badge
            key={`off-${mode}`}
            variant="warning"
            className="px-1.5 py-0 text-caption"
            title="این حالت روشن نیست؛ درخواست برای آن به این اتصال نمی‌رسد."
          >
            خاموش: {mode}
          </Badge>
        ))}
    </>
  );
}

/** One provider of a model, showing the settings that fit the model's kind. */
export function AiModelProviderRow({
  link,
  provider,
  rank,
  isLlm,
  pricing,
  officialPricing,
  isToggling,
  onEdit,
  onPricing,
  onToggle,
}: AiModelProviderRowProps) {
  const serves = isLlm
    ? pricing != null
    : (link.workflow_modes ?? []).length > 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0 flex-1 basis-56 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-foreground">
            {provider?.display_name ||
              provider?.name ||
              link.provider_uuid.slice(0, 8)}
          </span>
          {provider?.display_name && (
            <code className="font-mono text-caption text-muted-foreground">
              {provider.name}
            </code>
          )}
          <Badge variant={link.is_active ? "success" : "muted"}>
            {link.is_active ? "فعال" : "غیرفعال"}
          </Badge>
          {rank === 1 && link.is_active && serves && (
            <Badge variant="default">اولویت اول</Badge>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-caption text-muted-foreground">
          <span>اولویت: {rank.toLocaleString("fa-IR")}</span>
          {!isLlm && <MediaModes link={link} />}
          {isLlm && pricing !== undefined && (
            <LlmSummary pricing={pricing} officialPricing={officialPricing} />
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1">
        {isLlm && link.ai_model_id != null && link.ai_provider_id != null && (
          <Button
            variant={pricing === null ? "default" : "outline"}
            size="sm"
            onClick={onPricing}
          >
            تنظیمات LLM
          </Button>
        )}
        <Button variant="outline" size="sm" className="gap-1" onClick={onEdit}>
          <PencilIcon className="size-3.5" />
          {isLlm ? "اتصال" : "ویرایش"}
        </Button>
        <Button
          variant={link.is_active ? "ghost" : "outline"}
          size="sm"
          className="gap-1"
          disabled={isToggling}
          onClick={onToggle}
        >
          <PowerIcon className="size-3.5" />
          {link.is_active ? "غیرفعال‌سازی" : "فعال‌سازی"}
        </Button>
      </div>
    </div>
  );
}
