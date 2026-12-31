import { Textarea } from "@perpix/ui/components/textarea";
import { useState } from "react";
import { SparklesIcon, LoaderCircleIcon } from "@animateicons/react/lucide";
import { AllowedModelsPicker } from "./allowed-models-picker";
import { useSubscriptionActions } from "../hooks/use-subscription-actions";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@perpix/ui/components/dialog";
import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { useAppTranslate } from "@/hooks";
import { UsdmicroInputHint } from "@/components/custom/usdmicro-amount";
import { parseUsdmicro } from "@/utils/usdmicro";
import { Checkbox } from "@perpix/ui/components/checkbox";
import { SelectField } from "@perpix/ui/components/select";
import {
  SUBSCRIPTION_KIND_LABELS,
  type SubscriptionKind,
} from "../model/types";
import type { PlansRowItem } from "../hooks/use-plans-list";
import {
  hasStudioScopes,
  parseModelNames,
  parseScopes,
  parseLimitField,
  toPlanSettings,
  withStudioScopes,
} from "../model/plan-settings";
import { UsdmicroInput } from "@/components/custom/usdmicro-input";

interface PlanFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialPlan?: PlansRowItem | null;
  onSuccess?: () => void;
}

function PlanFormContent({
  initialPlan,
  onClose,
  onSuccess,
}: {
  initialPlan?: PlansRowItem | null;
  onClose: () => void;
  onSuccess?: () => void;
}) {
  const { t } = useAppTranslate();
  const isEdit = Boolean(initialPlan);

  const [kind, setKind] = useState<SubscriptionKind>(
    initialPlan?.kind ?? "core",
  );
  const [name, setName] = useState(initialPlan?.name ?? "");
  const [displayName, setDisplayName] = useState(
    initialPlan?.display_name ?? "",
  );
  const [description, setDescription] = useState(
    initialPlan?.description ?? "",
  );
  const [durationDays, setDurationDays] = useState(
    String(initialPlan?.duration_days ?? 30),
  );

  const baseMicro =
    (initialPlan as unknown as { base_price_usdmicro?: number })
      ?.base_price_usdmicro ?? 0;
  const discMicro =
    (initialPlan as unknown as { discounted_price_usdmicro?: number })
      ?.discounted_price_usdmicro ?? 0;

  const [basePriceUsdmicro, setBasePriceUsdmicro] = useState(String(baseMicro));
  const [discountedPriceUsdmicro, setDiscountedPriceUsdmicro] = useState(
    String(discMicro),
  );
  const [giftAmountUsdmicro, setGiftAmountUsdmicro] = useState(
    String(initialPlan?.balance_gift_amount_usdmicro ?? 0),
  );
  const [scopesStr, setScopesStr] = useState(
    initialPlan?.scopes ? Array.from(initialPlan.scopes).join(", ") : "",
  );
  const [allowedModelsStr, setAllowedModelsStr] = useState(
    initialPlan?.allowed_models
      ? Array.from(initialPlan.allowed_models).join(", ")
      : "",
  );
  const [captionPresetLimit, setCaptionPresetLimit] = useState(
    String(initialPlan?.settings.studio?.caption_preset_limit ?? ""),
  );
  const [transcriptDailyLimit, setTranscriptDailyLimit] = useState(
    String(initialPlan?.settings.studio?.transcript_daily_limit ?? ""),
  );
  const [transcriptMaxMinutes, setTranscriptMaxMinutes] = useState(() => {
    const seconds = (
      initialPlan?.settings.studio as
        | { transcript_max_duration_seconds?: number | null }
        | undefined
    )?.transcript_max_duration_seconds;
    return seconds == null ? "" : String(Math.ceil(seconds / 60));
  });
  // The generated types do not list the minute limits yet.
  const initialMinutes = initialPlan?.settings.studio as
    | {
        transcript_daily_minutes_limit?: number;
        transcript_monthly_minutes_limit?: number;
      }
    | undefined;
  const [transcriptDailyMinutes, setTranscriptDailyMinutes] = useState(
    String(initialMinutes?.transcript_daily_minutes_limit ?? ""),
  );
  const [transcriptMonthlyMinutes, setTranscriptMonthlyMinutes] = useState(
    String(initialMinutes?.transcript_monthly_minutes_limit ?? ""),
  );
  // Nor the export limits.
  const initialExport = initialPlan?.settings.studio as
    | {
        export_max_duration_seconds?: number | null;
        export_daily_limit?: number | null;
      }
    | undefined;
  const [exportMaxMinutes, setExportMaxMinutes] = useState(() => {
    const seconds = initialExport?.export_max_duration_seconds;
    return seconds == null ? "" : String(Math.ceil(seconds / 60));
  });
  const [exportDailyLimit, setExportDailyLimit] = useState(
    String(initialExport?.export_daily_limit ?? ""),
  );
  const [isActive, setIsActive] = useState(initialPlan?.is_active ?? true);
  const [isRecommended, setIsRecommended] = useState(
    initialPlan?.is_recommended ?? false,
  );
  const [isDefault, setIsDefault] = useState(initialPlan?.is_default ?? false);

  const { createPlan, updatePlan, isCreatingPlan, isUpdatingPlan } =
    useSubscriptionActions();
  const isSubmitting = isCreatingPlan || isUpdatingPlan;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const parsedBaseMicro = parseUsdmicro(basePriceUsdmicro || "0");
    const parsedDiscMicro = parseUsdmicro(discountedPriceUsdmicro || "0");
    const parsedGiftMicro = parseUsdmicro(
      kind === "core" ? giftAmountUsdmicro || "0" : "0",
    );
    if (
      parsedBaseMicro === null ||
      parsedDiscMicro === null ||
      parsedGiftMicro === null
    ) {
      return;
    }

    const parsedPresetLimit = parseLimitField(captionPresetLimit);
    if (parsedPresetLimit === null) return;
    const parsedTranscriptLimit = parseLimitField(transcriptDailyLimit);
    if (parsedTranscriptLimit === null) return;
    const parsedMaxMinutes = parseLimitField(transcriptMaxMinutes);
    if (parsedMaxMinutes === null) return;
    const parsedDailyMinutes = parseLimitField(transcriptDailyMinutes);
    if (parsedDailyMinutes === null) return;
    const parsedMonthlyMinutes = parseLimitField(transcriptMonthlyMinutes);
    if (parsedMonthlyMinutes === null) return;

    const parsedExportMinutes = parseLimitField(exportMaxMinutes);
    if (parsedExportMinutes === null) return;
    const parsedExportLimit = parseLimitField(exportDailyLimit);
    if (parsedExportLimit === null) return;

    const scopes = parseScopes(scopesStr);

    const settings = toPlanSettings(initialPlan?.settings, {
      captionPresetLimit: parsedPresetLimit,
      transcriptDailyLimit: parsedTranscriptLimit,
      transcriptMaxMinutes: parsedMaxMinutes,
      transcriptDailyMinutes: parsedDailyMinutes,
      transcriptMonthlyMinutes: parsedMonthlyMinutes,
      exportMaxMinutes: parsedExportMinutes,
      exportDailyLimit: parsedExportLimit,
    });

    const allowedModels = parseModelNames(allowedModelsStr);

    try {
      if (isEdit && initialPlan) {
        await updatePlan({
          planUuid: initialPlan.uuid,
          body: {
            display_name: displayName.trim() || undefined,
            description: description.trim() || undefined,
            duration_days: parseInt(durationDays, 10),
            is_active: isActive,
            is_recommended: isRecommended,
            is_default: isDefault,
            base_price_usdmicro: parsedBaseMicro,
            discounted_price_usdmicro: parsedDiscMicro,
            balance_gift_amount_usdmicro: parsedGiftMicro,
            scopes,
            allowed_models: allowedModels,
            settings,
          },
        });
      } else {
        await createPlan({
          kind,
          name: name.trim(),
          display_name: displayName.trim() || undefined,
          description: description.trim() || undefined,
          duration_days: parseInt(durationDays, 10) || 30,
          base_price_usdmicro: parsedBaseMicro,
          discounted_price_usdmicro: parsedDiscMicro,
          balance_gift_amount_usdmicro: parsedGiftMicro,
          scopes,
          allowed_models: allowedModels,
          settings,
          is_active: isActive,
          is_recommended: isRecommended,
          is_default: isDefault,
        });
      }
      onClose();
      onSuccess?.();
    } catch {
      // toast is handled in hook
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-2">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="plan-form-1"
            className="text-footnote font-semibold text-foreground"
          >
            {t("features.subscriptions.plans.fields.name", {
              defaultValue: "نام سیستمی پلن",
            })}{" "}
            <span className="text-destructive">*</span>
          </label>
          <Input
            id="plan-form-1"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isEdit}
            placeholder="pro-monthly"
            dir="ltr"
            required
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="plan-form-2"
            className="text-footnote font-semibold text-foreground"
          >
            {t("features.subscriptions.plans.fields.displayName", {
              defaultValue: "نام نمایشی پلن",
            })}
          </label>
          <Input
            id="plan-form-2"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="پلن حرفه‌ای ماهانه"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="plan-form-3"
          className="text-footnote font-semibold text-foreground"
        >
          {t("features.subscriptions.plans.fields.description", {
            defaultValue: "توضیحات پلن",
          })}
        </label>
        <Input
          id="plan-form-3"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="دسترسی نامحدود به مدل‌های پیشرفته..."
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="plan-form-4"
            className="text-footnote font-semibold text-foreground"
          >
            {t("features.subscriptions.plans.fields.durationDays", {
              defaultValue: "مدت اعتبار (روز)",
            })}{" "}
            <span className="text-destructive">*</span>
          </label>
          <Input
            id="plan-form-4"
            type="number"
            min={1}
            value={durationDays}
            onChange={(e) => setDurationDays(e.target.value)}
            dir="ltr"
            required
          />
          {isEdit && (
            <p className="text-caption text-muted-foreground">
              {t("features.subscriptions.plans.fields.durationDaysHint", {
                defaultValue:
                  "فقط روی خریدهای بعدی اعمال می‌شود؛ اشتراک‌های فعلی همان تاریخ پایان قبلی را دارند.",
              })}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <span
            id="plan-kind-label"
            className="block text-footnote font-semibold text-foreground"
          >
            نوع اشتراک
          </span>
          <SelectField
            aria-labelledby="plan-kind-label"
            value={kind}
            disabled={isEdit}
            onValueChange={(val) => {
              if (val) setKind(val as SubscriptionKind);
            }}
            options={[
              { value: "core", label: SUBSCRIPTION_KIND_LABELS.core },
              { value: "caption", label: SUBSCRIPTION_KIND_LABELS.caption },
            ]}
            popupVariant="flat"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="plan-form-5"
            className="text-footnote font-semibold text-foreground"
          >
            {t("features.subscriptions.plans.fields.giftAmountUsd", {
              defaultValue: "مبلغ شارژ اولیهٔ کیف پول (میکرودلار)",
            })}
          </label>
          <UsdmicroInput
            id="plan-form-5"
            value={giftAmountUsdmicro}
            onValueChange={(v) => setGiftAmountUsdmicro(v)}
          />
          <UsdmicroInputHint value={giftAmountUsdmicro} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="plan-form-6"
            className="text-footnote font-semibold text-foreground"
          >
            {t("features.subscriptions.plans.fields.basePriceUsd", {
              defaultValue: "قیمت پایه (میکرودلار)",
            })}
          </label>
          <UsdmicroInput
            id="plan-form-6"
            value={basePriceUsdmicro}
            onValueChange={(v) => setBasePriceUsdmicro(v)}
          />
          <UsdmicroInputHint value={basePriceUsdmicro} />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="plan-form-7"
            className="text-footnote font-semibold text-foreground"
          >
            {t("features.subscriptions.plans.fields.discountedPriceUsd", {
              defaultValue: "قیمت با تخفیف (میکرودلار)",
            })}
          </label>
          <UsdmicroInput
            id="plan-form-7"
            value={discountedPriceUsdmicro}
            onValueChange={(v) => setDiscountedPriceUsdmicro(v)}
          />
          <UsdmicroInputHint value={discountedPriceUsdmicro} />
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="plan-form-8"
          className="text-footnote font-semibold text-foreground"
        >
          {t("features.subscriptions.plans.fields.scopes", {
            defaultValue: "دسترسی‌ها (با کاما جدا کنید)",
          })}
        </label>
        <Input
          id="plan-form-8"
          value={scopesStr}
          onChange={(e) => setScopesStr(e.target.value)}
          placeholder="ai:chat, ai:image"
          dir="ltr"
        />
        <p className="text-footnote text-muted-foreground">
          {t("features.subscriptions.plans.hints.scopes", {
            defaultValue:
              "این دسترسی‌ها فقط برای ورود از مرورگر اعمال می‌شود. کلیدهای API با کیف پول کار می‌کنند و به اشتراک نیاز ندارند.",
          })}
        </p>
      </div>

      {isDefault && kind === "core" && (
        <div className="space-y-2">
          <label
            htmlFor="plan-form-9"
            className="text-footnote font-semibold text-foreground"
          >
            {t("features.subscriptions.plans.fields.allowedModels", {
              defaultValue: "مدل‌های مجاز کاربر رایگان (با کاما جدا کنید)",
            })}
          </label>
          <Textarea
            id="plan-form-9"
            rows={3}
            value={allowedModelsStr}
            onChange={(e) => setAllowedModelsStr(e.target.value)}
            placeholder="gpt-4o, claude-3-5-sonnet"
            dir="ltr"
          />
          <AllowedModelsPicker
            selected={parseModelNames(allowedModelsStr)}
            onChange={(names) => setAllowedModelsStr(names.join(", "))}
          />
          <p className="text-footnote text-muted-foreground">
            {t("features.subscriptions.plans.hints.allowedModels", {
              defaultValue:
                "کاربران بدون اشتراک و کاربران API فقط به این مدل‌ها دسترسی دارند. مدل رونویسی استودیو و مدل‌های تصویر و ویدیو را هم اینجا اضافه کنید و مطمئن شوید قیمت دارند.",
            })}
          </p>
        </div>
      )}

      <section className="space-y-3 rounded-control border border-border p-3">
        <div>
          <h3 className="text-body font-bold text-foreground">
            {t("features.subscriptions.plans.settings.title", {
              defaultValue: "تنظیمات",
            })}
          </h3>
          <p className="text-footnote text-muted-foreground">
            {t("features.subscriptions.plans.settings.description", {
              defaultValue:
                "محدودیت‌ها و امکانات هر بخش از محصول برای کاربران این پلن.",
            })}
          </p>
        </div>

        <div className="space-y-3 rounded-control bg-muted/30 p-3">
          <h4 className="text-footnote font-bold text-foreground">
            {t("features.subscriptions.plans.settings.studio.title", {
              defaultValue: "استودیو",
            })}
          </h4>

          <label className="flex cursor-pointer items-center gap-2 text-footnote font-medium">
            <Checkbox
              size="sm"
              checked={hasStudioScopes(parseScopes(scopesStr))}
              onCheckedChange={(checked) =>
                setScopesStr(
                  withStudioScopes(
                    parseScopes(scopesStr),
                    Boolean(checked),
                  ).join(", "),
                )
              }
            />
            <span>
              {t("features.subscriptions.plans.settings.studio.enabled", {
                defaultValue: "دسترسی به استودیو",
              })}
            </span>
          </label>
          <p className="text-footnote text-muted-foreground" dir="ltr">
            studio:read, studio:write
          </p>
          <p className="text-footnote text-muted-foreground">
            {t("features.subscriptions.plans.settings.studio.apiNote", {
              defaultValue:
                "این محدودیت‌ها برای استفاده داخل برنامه است. فراخوانی از طریق API با کیف پول انجام می‌شود (۵۰ رونویسی در روز، حداکثر ۳۰ دقیقه برای هر فایل).",
            })}
          </p>

          <div className="space-y-2">
            <label
              htmlFor="plan-form-10"
              className="text-footnote font-semibold text-foreground"
            >
              {t(
                "features.subscriptions.plans.settings.studio.exportMaxMinutes",
                {
                  defaultValue: "حداکثر طول خروجی ویدیو (دقیقه)",
                },
              )}
            </label>
            <Input
              id="plan-form-10"
              type="number"
              min={0}
              step={1}
              value={exportMaxMinutes}
              onChange={(e) => setExportMaxMinutes(e.target.value)}
              dir="ltr"
            />
            <p className="text-footnote text-muted-foreground">
              {t(
                "features.subscriptions.plans.settings.studio.exportMaxMinutesHint",
                {
                  defaultValue:
                    "خالی: پیش‌فرض اپ (رایگان ۱ دقیقه، پولی ۱۰ دقیقه). صفر یعنی نامحدود.",
                },
              )}
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="plan-form-11"
              className="text-footnote font-semibold text-foreground"
            >
              {t(
                "features.subscriptions.plans.settings.studio.exportDailyLimit",
                {
                  defaultValue: "سقف روزانه خروجی ویدیو",
                },
              )}
            </label>
            <Input
              id="plan-form-11"
              type="number"
              min={0}
              step={1}
              value={exportDailyLimit}
              onChange={(e) => setExportDailyLimit(e.target.value)}
              dir="ltr"
            />
            <p className="text-footnote text-muted-foreground">
              {t(
                "features.subscriptions.plans.settings.studio.exportDailyLimitHint",
                {
                  defaultValue:
                    "خالی: پیش‌فرض اپ (رایگان ۵، پولی ۵۰). صفر یعنی نامحدود.",
                },
              )}
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="plan-form-12"
              className="text-footnote font-semibold text-foreground"
            >
              {t(
                "features.subscriptions.plans.settings.studio.captionPresetLimit",
                {
                  defaultValue: "تعداد قالب کپشن ذخیره‌شده برای هر کاربر",
                },
              )}
            </label>
            <Input
              id="plan-form-12"
              type="number"
              min={0}
              step={1}
              value={captionPresetLimit}
              onChange={(e) => setCaptionPresetLimit(e.target.value)}
              dir="ltr"
            />
            <p className="text-footnote text-muted-foreground">
              {t(
                "features.subscriptions.plans.settings.studio.captionPresetLimitHint",
                {
                  defaultValue:
                    "تعداد قالب‌هایی که کاربر می‌تواند ذخیره کند. صفر یا خالی یعنی پلن محدودیتی نمی‌گذارد (سقف کلی سیستم ۱۰۰ است).",
                },
              )}
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="plan-form-13"
              className="text-footnote font-semibold text-foreground"
            >
              {t(
                "features.subscriptions.plans.settings.studio.transcriptDailyLimit",
                {
                  defaultValue: "سقف روزانه تولید زیرنویس هوشمند برای هر کاربر",
                },
              )}
            </label>
            <Input
              id="plan-form-13"
              type="number"
              min={0}
              step={1}
              value={transcriptDailyLimit}
              onChange={(e) => setTranscriptDailyLimit(e.target.value)}
              dir="ltr"
            />
            <p className="text-footnote text-muted-foreground">
              {t(
                "features.subscriptions.plans.settings.studio.transcriptDailyLimitHint",
                {
                  defaultValue:
                    "فقط تبدیل صدا به متن را محدود می‌کند و در هر ۲۴ ساعت می‌شمارد. هر درخواست جدید به مدل، حتی ناموفق، یک واحد حساب می‌شود؛ استفادهٔ دوباره از زیرنویس موجود حساب نمی‌شود. صفر یا خالی یعنی نامحدود.",
                },
              )}
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="plan-form-14"
              className="text-footnote font-semibold text-foreground"
            >
              {t(
                "features.subscriptions.plans.settings.studio.transcriptMaxMinutes",
                {
                  defaultValue:
                    "حداکثر طول هر ویدیو برای زیرنویس هوشمند (دقیقه)",
                },
              )}
            </label>
            <Input
              id="plan-form-14"
              type="number"
              min={0}
              step={1}
              value={transcriptMaxMinutes}
              onChange={(e) => setTranscriptMaxMinutes(e.target.value)}
              dir="ltr"
            />
            <p className="text-footnote text-muted-foreground">
              {t(
                "features.subscriptions.plans.settings.studio.transcriptMaxMinutesHint",
                {
                  defaultValue:
                    "ویدیوی طولانی‌تر از این مقدار زیرنویس نمی‌شود و اپ آن را پیشنهاد نمی‌دهد. صفر یا خالی یعنی نامحدود.",
                },
              )}
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="plan-form-15"
              className="text-footnote font-semibold text-foreground"
            >
              {t(
                "features.subscriptions.plans.settings.studio.transcriptDailyMinutes",
                {
                  defaultValue: "سقف دقیقهٔ زیرنویس هوشمند در روز",
                },
              )}
            </label>
            <Input
              id="plan-form-15"
              type="number"
              min={0}
              step={1}
              value={transcriptDailyMinutes}
              onChange={(e) => setTranscriptDailyMinutes(e.target.value)}
              dir="ltr"
            />
            <p className="text-footnote text-muted-foreground">
              {t(
                "features.subscriptions.plans.settings.studio.transcriptDailyMinutesHint",
                {
                  defaultValue:
                    "مجموع طول ویدیوها در هر ۲۴ ساعت، حتی درخواست‌های ناموفق. صفر یا خالی یعنی نامحدود.",
                },
              )}
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="plan-form-16"
              className="text-footnote font-semibold text-foreground"
            >
              {t(
                "features.subscriptions.plans.settings.studio.transcriptMonthlyMinutes",
                {
                  defaultValue: "سقف دقیقهٔ زیرنویس هوشمند در ماه",
                },
              )}
            </label>
            <Input
              id="plan-form-16"
              type="number"
              min={0}
              step={1}
              value={transcriptMonthlyMinutes}
              onChange={(e) => setTranscriptMonthlyMinutes(e.target.value)}
              dir="ltr"
            />
            <p className="text-footnote text-muted-foreground">
              {t(
                "features.subscriptions.plans.settings.studio.transcriptMonthlyMinutesHint",
                {
                  defaultValue:
                    "مجموع طول ویدیوها در ۳۰ روز اخیر، حتی درخواست‌های ناموفق. صفر یا خالی یعنی نامحدود.",
                },
              )}
            </p>
          </div>
        </div>
      </section>

      <div className="space-y-2 pt-2">
        <div className="flex flex-wrap gap-4">
          <label className="flex cursor-pointer items-center gap-2 text-footnote font-medium">
            <Checkbox
              size="sm"
              checked={isActive}
              onCheckedChange={(checked) => setIsActive(Boolean(checked))}
            />
            <span>
              {t("features.subscriptions.plans.fields.isActive", {
                defaultValue: "پلن فعال و قابل خرید باشد",
              })}
            </span>
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-footnote font-medium">
            <Checkbox
              size="sm"
              checked={isRecommended}
              onCheckedChange={(checked) => setIsRecommended(Boolean(checked))}
            />
            <span>
              {t("features.subscriptions.plans.fields.isRecommended", {
                defaultValue: "پیشنهاد ویژه (Recommended)",
              })}
            </span>
          </label>

          {isEdit && (
            <label className="flex cursor-pointer items-center gap-2 text-footnote font-medium">
              <Checkbox
                size="sm"
                checked={isDefault}
                onCheckedChange={(checked) => setIsDefault(Boolean(checked))}
              />
              <span>
                {t("features.subscriptions.plans.fields.isDefault", {
                  defaultValue: "پلن پیش‌فرض",
                })}
              </span>
            </label>
          )}
        </div>
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSubmitting}
        >
          {t("common.cancel", { defaultValue: "انصراف" })}
        </Button>
        <Button
          variant="tinted"
          type="submit"
          disabled={isSubmitting || !name.trim()}
        >
          {isSubmitting && <LoaderCircleIcon className="size-4 animate-spin" />}
          {isEdit
            ? t("common.save", { defaultValue: "ذخیره تغییرات" })
            : t("features.subscriptions.plans.createSubmit", {
                defaultValue: "ایجاد پلن",
              })}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function PlanFormDialog({
  open,
  onOpenChange,
  initialPlan,
  onSuccess,
}: PlanFormDialogProps) {
  const { t } = useAppTranslate();
  const isEdit = Boolean(initialPlan);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="xl" closeLabel="بستن">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <SparklesIcon className="size-5 text-primary" />
            <DialogTitle>
              {isEdit
                ? t("features.subscriptions.plans.editTitle", {
                    defaultValue: "ویرایش پلن اشتراک",
                  })
                : t("features.subscriptions.plans.createTitle", {
                    defaultValue: "ایجاد پلن اشتراک جدید",
                  })}
            </DialogTitle>
          </div>
          <DialogDescription>
            {isEdit
              ? t("features.subscriptions.plans.editDesc", {
                  defaultValue: "مشخصات و قیمت پلن اشتراک را به‌روزرسانی کنید.",
                })
              : t("features.subscriptions.plans.createDesc", {
                  defaultValue:
                    "پلن اشتراک جدید برای دسترسی کاربران به خدمات تعریف کنید.",
                })}
          </DialogDescription>
        </DialogHeader>

        {open && (
          <PlanFormContent
            key={initialPlan ? initialPlan.uuid : "create"}
            initialPlan={initialPlan}
            onClose={() => onOpenChange(false)}
            onSuccess={onSuccess}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
