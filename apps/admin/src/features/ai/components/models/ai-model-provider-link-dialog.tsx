import { useState } from "react";
import { LinkIcon, SlidersHorizontalIcon } from "@animateicons/react/lucide";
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
import { useAppTranslate } from "@/hooks";
import { useAiModelActions } from "../../hooks/use-ai-model-actions";
import { servedModes } from "../../model/link-modes";
import { parseJsonObject, stringifyJsonObject } from "../../model/json-object";
import { JsonObjectField } from "../json-object-field";
import type {
  AiRegistryModelProviderLinkDetail,
  ProvidersRow,
} from "../../model/types";

interface AiModelProviderLinkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  modelUuid: string;
  modelName: string;
  /** An LLM link has no modes; its settings are the token prices. */
  isLlm: boolean;
  /** Link being edited; `null` opens the dialog in "add provider" mode. */
  link: AiRegistryModelProviderLinkDetail | null;
  /** Providers that can still be linked (add mode only). */
  availableProviders: readonly ProvidersRow[];
  /** Current provider order (highest priority first); a new link is appended. */
  orderedProviderUuids: readonly string[];
  onSuccess?: () => void;
}

const parseModes = (value: string) =>
  value
    .split(",")
    .map((mode) => mode.trim())
    .filter(Boolean);

/**
 * Add a provider to a model, or edit an existing link. Priority is managed by
 * ordering the list in the panel, not by typing a number here. Mount with a
 * `key` per target so the form state resets between uses.
 */
export function AiModelProviderLinkDialog({
  open,
  onOpenChange,
  modelUuid,
  modelName,
  isLlm,
  link,
  availableProviders,
  orderedProviderUuids,
  onSuccess,
}: AiModelProviderLinkDialogProps) {
  const { t } = useAppTranslate();
  const { addProvider, updateProviderLink, reorderProviders } =
    useAiModelActions();
  const isEditing = link !== null;

  const [providerUuid, setProviderUuid] = useState("");
  const [isActive, setIsActive] = useState(link?.is_active ?? true);
  const [workflowModes, setWorkflowModes] = useState(
    (link?.workflow_modes ?? []).join(", "),
  );
  const initialModesText = stringifyJsonObject(link?.modes);
  const [modesText, setModesText] = useState(initialModesText);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const modesConfig = parseJsonObject(modesText);
  // Checkboxes follow the config being edited, so a mode added below can be switched on at once.
  const editedServedModes = modesConfig.ok
    ? servedModes({ modes: modesConfig.value })
    : [];

  const canSubmit = (isEditing || providerUuid !== "") && modesConfig.ok;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || isSubmitting || !modesConfig.ok) return;

    setIsSubmitting(true);
    try {
      const modes = parseModes(workflowModes);
      if (isEditing) {
        if (!link.provider_uuid) return;
        await updateProviderLink(modelUuid, link.provider_uuid, {
          is_active: isActive,
          ...(isLlm ? {} : { workflow_modes: modes }),
          // Unchanged text is not resent: the stored config can be large.
          ...(modesText !== initialModesText
            ? { modes: modesConfig.value }
            : {}),
        });
      } else {
        await addProvider(modelUuid, {
          ai_provider_uuid: providerUuid,
          is_active: isActive,
          workflow_modes: modes,
          modes: modesConfig.value,
          priority: 10,
        });
        // New providers go to the end of the list (lowest priority).
        await reorderProviders(
          modelUuid,
          [...orderedProviderUuids, providerUuid],
          { silent: true },
        );
      }
      onOpenChange(false);
      onSuccess?.();
    } catch {
      // toast handled in hook
    } finally {
      setIsSubmitting(false);
    }
  };

  const Icon = isEditing ? SlidersHorizontalIcon : LinkIcon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="default" closeLabel="بستن">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon className="size-5 text-primary" />
            {isEditing
              ? t("features.ai.models.editProviderTitle", {
                  defaultValue: "ویرایش اتصال ارائه‌دهنده",
                })
              : t("features.ai.models.linkProviderTitle", {
                  defaultValue: "افزودن ارائه‌دهنده به مدل",
                })}
          </DialogTitle>
          <DialogDescription>
            مدل{" "}
            <strong className="font-mono text-foreground">{modelName}</strong>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2 text-body">
          {!isEditing && (
            <div>
              <label
                id="ai-link-provider-label"
                className="mb-1 block text-footnote font-semibold text-foreground"
              >
                {t("features.ai.models.selectProvider", {
                  defaultValue: "ارائه‌دهنده (AI Provider)",
                })}{" "}
                *
              </label>
              {availableProviders.length === 0 ? (
                <p className="text-footnote text-muted-foreground">
                  همهٔ ارائه‌دهندگان موجود قبلاً به این مدل متصل شده‌اند.
                </p>
              ) : (
                <SelectField
                  aria-labelledby="ai-link-provider-label"
                  value={providerUuid || null}
                  onValueChange={(val) => setProviderUuid(val ?? "")}
                  placeholder="انتخاب کنید..."
                  searchable
                  searchPlaceholder="جستجوی ارائه‌دهنده..."
                  options={availableProviders.map((p) => ({
                    value: p.uuid,
                    label: p.display_name
                      ? `${p.display_name} (${p.name})`
                      : p.name,
                  }))}
                  popupVariant="flat"
                />
              )}
            </div>
          )}

          {isLlm ? (
            <p className="text-footnote text-muted-foreground">
              نام مدل، نوع API و قیمت توکن در «تنظیمات LLM» همین اتصال ثبت
              می‌شود.
            </p>
          ) : (
            <>
              <div>
                <label className="mb-1 block text-footnote font-semibold text-foreground">
                  {t("features.ai.models.workflowModes", {
                    defaultValue: "حالت‌های Workflow",
                  })}
                </label>
                {editedServedModes.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {editedServedModes.map((mode) => {
                      const on = parseModes(workflowModes).includes(mode);
                      return (
                        <label
                          key={mode}
                          dir="ltr"
                          className="flex cursor-pointer items-center gap-2 rounded-control border px-2 py-1 font-mono text-footnote"
                        >
                          <Checkbox
                            checked={on}
                            size="sm"
                            onCheckedChange={() =>
                              setWorkflowModes(
                                (on
                                  ? parseModes(workflowModes).filter(
                                      (m) => m !== mode,
                                    )
                                  : [...parseModes(workflowModes), mode]
                                ).join(", "),
                              )
                            }
                          />
                          {mode}
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <Input
                    dir="ltr"
                    value={workflowModes}
                    onChange={(e) => setWorkflowModes(e.target.value)}
                    placeholder="text_to_image, image_to_image"
                  />
                )}
                <span className="mt-1 block text-caption text-muted-foreground">
                  فقط حالت‌های روشن درخواست می‌گیرند. خالی یعنی همهٔ حالت‌ها
                  خاموش‌اند و هر درخواست برای این اتصال رد می‌شود.
                </span>
              </div>

              <details className="rounded-control border p-3">
                <summary className="cursor-pointer text-footnote font-semibold">
                  تنظیمات هر حالت (modes)
                </summary>
                <div className="pt-3">
                  <JsonObjectField
                    id="link-modes"
                    label="modes (JSON)"
                    hint="schema، نگاشت فیلدها، قرارداد خروجی و قیمت هر حالت. مقدار حالت‌های روشن را با دقت عوض کنید."
                    value={modesText}
                    onChange={setModesText}
                    rows={16}
                  />
                </div>
              </details>
            </>
          )}

          <div className="flex items-center gap-2 pt-1">
            <Checkbox
              id="link-active-toggle"
              size="sm"
              checked={isActive}
              onCheckedChange={(checked) => setIsActive(Boolean(checked))}
            />
            <label
              htmlFor="link-active-toggle"
              className="cursor-pointer text-footnote font-medium"
            >
              اتصال فعال باشد (ارسال درخواست به این ارائه‌دهنده مجاز باشد)
            </label>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t("common.cancel", { defaultValue: "انصراف" })}
            </Button>
            <Button
              variant="tinted"
              type="submit"
              disabled={isSubmitting || !canSubmit}
            >
              {isSubmitting
                ? t("common.submitting", { defaultValue: "در حال ذخیره..." })
                : isEditing
                  ? t("common.save", { defaultValue: "ذخیره" })
                  : t("features.ai.models.linkConfirm", {
                      defaultValue: "افزودن ارائه‌دهنده",
                    })}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
