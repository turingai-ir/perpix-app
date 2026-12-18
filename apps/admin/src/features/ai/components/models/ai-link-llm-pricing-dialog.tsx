import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@perpix/ui/components/checkbox";
import { SelectField } from "@perpix/ui/components/select";
import { useLinkLlmPricing } from "../../hooks/use-link-llm-pricing";
import type { LlmPricingForm, RatesForm } from "../../model/llm-pricing";

const PROTOCOLS = [
  { value: "anthropic_messages", label: "Anthropic" },
  { value: "openai_chat", label: "OpenAI" },
];

const RATE_FIELDS: readonly { key: keyof RatesForm; label: string }[] = [
  { key: "input", label: "ورودی" },
  { key: "output", label: "خروجی" },
  { key: "cache_read", label: "خواندن از cache" },
  { key: "cache_creation", label: "نوشتن در cache" },
];

function RatesFields({
  title,
  rates,
  onChange,
}: {
  title: string;
  rates: RatesForm;
  onChange: (rates: RatesForm) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">
        {title}
        <span className="ms-1 text-xs text-muted-foreground">
          (دلار برای هر ۱ میلیون توکن)
        </span>
      </legend>
      <div className="grid grid-cols-2 gap-2">
        {RATE_FIELDS.map((field) => (
          <label key={field.key} className="space-y-1 text-xs">
            <span className="text-muted-foreground">{field.label}</span>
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
      <label className="block space-y-1 text-sm">
        <span>نام مدل نزد ارائه‌دهنده</span>
        <Input
          dir="ltr"
          maxLength={128}
          placeholder="claude-sonnet-5-5"
          value={form.upstreamModel}
          onChange={(e) => onChange({ ...form, upstreamModel: e.target.value })}
        />
      </label>
      <div className="space-y-1 text-sm">
        <span>نوع API</span>
        <SelectField
          value={form.protocol}
          options={PROTOCOLS}
          onValueChange={(value) =>
            onChange({ ...form, protocol: value as LlmPricingForm["protocol"] })
          }
        />
      </div>
      <RatesFields
        title="هزینهٔ ارائه‌دهنده"
        rates={form.upstream}
        onChange={(upstream) => onChange({ ...form, upstream })}
      />
      <label className="flex items-center gap-2 text-sm">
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
          rates={form.customer}
          onChange={(customer) => onChange({ ...form, customer })}
        />
      )}
    </div>
  );
}

interface AiLinkLlmPricingDialogProps {
  aiModelId: number;
  aiProviderId: number;
  onClose: () => void;
}

/** What makes a provider link sellable as an LLM: the upstream model name, its API and its prices. */
export function AiLinkLlmPricingDialog({
  aiModelId,
  aiProviderId,
  onClose,
}: AiLinkLlmPricingDialogProps) {
  const { form, setForm, hasPricing, loadError, pending, save, remove } =
    useLinkLlmPricing(aiModelId, aiProviderId, onClose);
  const [confirmingRemove, setConfirmingRemove] = useState(false);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] max-w-md overflow-y-auto">
        <DialogHeader>
          <DialogTitle>قیمت LLM</DialogTitle>
          <DialogDescription>
            فقط برای مدل‌های متنی که از طریق API فروخته می‌شوند.
          </DialogDescription>
        </DialogHeader>
        {loadError && (
          <p role="alert" className="text-sm text-destructive">
            {loadError === "forbidden"
              ? "شما اجازهٔ دیدن و تغییر قیمت‌ها را ندارید. این بخش فقط برای مدیر ارشد است."
              : "قیمت این اتصال خوانده نشد. پنجره را ببندید و دوباره تلاش کنید."}
          </p>
        )}
        {!loadError && !form && (
          <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
        )}
        {form && <PricingFields form={form} onChange={setForm} />}
        <DialogFooter className="gap-2 pt-4">
          {hasPricing && (
            <Button
              variant="outline"
              disabled={pending}
              onClick={() => setConfirmingRemove(true)}
            >
              حذف قیمت
            </Button>
          )}
          <Button disabled={!form || pending} onClick={save}>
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
