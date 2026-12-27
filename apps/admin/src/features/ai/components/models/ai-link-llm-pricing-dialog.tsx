import { useState } from "react";
import { ConfirmDialog } from "@/components/custom/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { Checkbox } from "@perpix/ui/components/checkbox";
import { SelectField } from "@perpix/ui/components/select";
import { useLinkLlmPricing } from "../../hooks/use-link-llm-pricing";
import type {
  LlmPricingForm,
  Protocol,
  RatesForm,
} from "../../model/llm-pricing";

const PROTOCOLS = [
  { value: "anthropic_messages", label: "Anthropic" },
  { value: "openai_chat", label: "OpenAI" },
  { value: "openai_responses", label: "OpenAI Responses" },
];

const RATE_FIELDS: readonly { key: keyof RatesForm; label: string }[] = [
  { key: "input", label: "ورودی" },
  { key: "output", label: "خروجی" },
  { key: "cache_read", label: "خواندن از cache" },
  { key: "cache_creation", label: "نوشتن در cache" },
];

function RatesFields({
  title,
  cacheRequired,
  rates,
  onChange,
}: {
  title: string;
  cacheRequired: boolean;
  rates: RatesForm;
  onChange: (rates: RatesForm) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-body font-medium">
        {title}
        <span className="ms-1 text-footnote text-muted-foreground">
          (دلار برای هر ۱ میلیون توکن)
        </span>
      </legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {RATE_FIELDS.map((field) => (
          <label key={field.key} className="space-y-1 text-footnote">
            <span className="text-muted-foreground">
              {field.label}
              {field.key.startsWith("cache_") && !cacheRequired && " (اختیاری)"}
            </span>
            <Input
              dir="ltr"
              inputMode="decimal"
              value={rates[field.key]}
              onChange={(e) =>
                onChange({ ...rates, [field.key]: e.target.value })
              }
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function PricingFields({
  form,
  onChange,
}: {
  form: LlmPricingForm;
  onChange: (form: LlmPricingForm) => void;
}) {
  return (
    <div className="space-y-4">
      <label className="block space-y-1 text-body">
        <span>نام مدل نزد ارائه‌دهنده</span>
        <Input
          dir="ltr"
          maxLength={128}
          placeholder={
            form.protocol === "anthropic_messages"
              ? "claude-sonnet-5-5"
              : "gpt-5.4-nano"
          }
          value={form.upstreamModel}
          onChange={(e) => onChange({ ...form, upstreamModel: e.target.value })}
        />
      </label>
      <div className="space-y-1 text-body">
        <span id="ai-pricing-protocol-label">نوع API</span>
        <SelectField
          aria-labelledby="ai-pricing-protocol-label"
          value={form.protocol}
          options={PROTOCOLS}
          onValueChange={(value) =>
            onChange({ ...form, protocol: value as LlmPricingForm["protocol"] })
          }
        />
      </div>
      <RatesFields
        title="هزینهٔ ارائه‌دهنده"
        cacheRequired={form.protocol === "anthropic_messages"}
        rates={form.upstream}
        onChange={(upstream) => onChange({ ...form, upstream })}
      />
      <label className="flex items-center gap-2 text-body">
        <Checkbox
          checked={form.sameAsCost}
          onCheckedChange={(checked) =>
            onChange({ ...form, sameAsCost: checked === true })
          }
        />
        مشتری همین مبلغ را می‌پردازد
      </label>
      {!form.sameAsCost && (
        <RatesFields
          title="قیمت مشتری"
          cacheRequired={false}
          rates={form.customer}
          onChange={(customer) => onChange({ ...form, customer })}
        />
      )}
      <LongContextFields form={form} onChange={onChange} />
    </div>
  );
}

/** Optional dearer rates for a prompt past a size, as Runware and Anthropic charge for long context. */
function LongContextFields({
  form,
  onChange,
}: {
  form: LlmPricingForm;
  onChange: (form: LlmPricingForm) => void;
}) {
  return (
    <div className="space-y-3 border-t pt-3">
      <label className="block space-y-1 text-body">
        <span>کانتکست طولانی: بالای چند توکن پرامپت (اختیاری)</span>
        <Input
          dir="ltr"
          inputMode="numeric"
          placeholder="200000"
          value={form.longAbove}
          onChange={(e) => onChange({ ...form, longAbove: e.target.value })}
        />
        <span className="block text-footnote text-muted-foreground">
          اگر پرامپت (ورودی به‌همراه cache) از این عدد بیشتر باشد، کل درخواست با
          قیمت‌های زیر حساب می‌شود.
        </span>
      </label>
      {form.longAbove.trim() !== "" && (
        <RatesFields
          title="هزینهٔ ارائه‌دهنده در کانتکست طولانی"
          cacheRequired={form.protocol === "anthropic_messages"}
          rates={form.upstreamLong}
          onChange={(upstreamLong) => onChange({ ...form, upstreamLong })}
        />
      )}
      {form.longAbove.trim() !== "" && !form.sameAsCost && (
        <RatesFields
          title="قیمت مشتری در کانتکست طولانی"
          cacheRequired={false}
          rates={form.customerLong}
          onChange={(customerLong) => onChange({ ...form, customerLong })}
        />
      )}
    </div>
  );
}

interface AiLinkLlmPricingDialogProps {
  aiModelId: number;
  aiProviderId: number;
  providerName: string;
  defaultProtocol: Protocol;
  onClose: () => void;
}

/** What makes a provider link sellable as an LLM: the upstream model name, its API and its prices. */
export function AiLinkLlmPricingDialog({
  aiModelId,
  aiProviderId,
  providerName,
  defaultProtocol,
  onClose,
}: AiLinkLlmPricingDialogProps) {
  const { form, setForm, hasPricing, loadError, pending, save, remove } =
    useLinkLlmPricing(aiModelId, aiProviderId, onClose, defaultProtocol);
  const [confirmingRemove, setConfirmingRemove] = useState(false);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent size="default" closeLabel="بستن">
        <DialogHeader>
          <DialogTitle>تنظیمات LLM · {providerName}</DialogTitle>
          <DialogDescription>
            نام مدل، نوع API و قیمت توکن. بدون این‌ها اتصال از طریق API فروخته
            نمی‌شود.
          </DialogDescription>
        </DialogHeader>
        {loadError && (
          <p role="alert" className="text-body text-destructive">
            {loadError === "forbidden"
              ? "شما اجازهٔ دیدن و تغییر قیمت‌ها را ندارید. این بخش فقط برای مدیر ارشد است."
              : "قیمت این اتصال خوانده نشد. پنجره را ببندید و دوباره تلاش کنید."}
          </p>
        )}
        {!loadError && !form && (
          <p className="text-body text-muted-foreground">در حال بارگذاری...</p>
        )}
        {form && <PricingFields form={form} onChange={setForm} />}
        <DialogFooter>
          {hasPricing && (
            <Button
              variant="outline"
              disabled={pending}
              onClick={() => setConfirmingRemove(true)}
            >
              حذف قیمت
            </Button>
          )}
          <Button variant="tinted" disabled={!form || pending} onClick={save}>
            {pending ? "در حال ذخیره..." : "ذخیره"}
          </Button>
        </DialogFooter>
      </DialogContent>
      <ConfirmDialog
        open={confirmingRemove}
        onOpenChange={setConfirmingRemove}
        title="حذف قیمت LLM"
        description="با حذف قیمت، این اتصال دیگر از طریق API فروخته نمی‌شود."
        variant="destructive"
        isLoading={pending}
        onConfirm={remove}
      />
    </Dialog>
  );
}
