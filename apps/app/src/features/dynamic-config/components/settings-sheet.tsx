import { useState } from "react";
import {
  CheckIcon,
  RotateCcwIcon,
  SlidersHorizontalIcon,
} from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@perpix/ui/components/sheet";
import { useAppTranslate } from "@/shared/hooks";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { useConfigSettings } from "../hooks/use-config-settings";
import type { DynamicConfigForm } from "../model/field-types";
import { SettingsFields } from "./settings-fields";

const settle = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** Everything a model offers beyond the chips. Changes are live; the sheet only checks them before it closes. */
export function ConfigSettingsSheet({
  dynamicForm,
  fieldNames,
  disabled,
  modelName,
}: {
  dynamicForm: DynamicConfigForm;
  fieldNames: readonly string[];
  disabled?: boolean;
  modelName?: string;
}) {
  const { t } = useAppTranslate();
  const mobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [professionalOpen, setProfessionalOpen] = useState(false);
  const [validating, setValidating] = useState(false);
  const settings = useConfigSettings(dynamicForm, fieldNames);
  const changedCount = settings.changed.length;

  const confirm = async () => {
    setValidating(true);
    try {
      // A field that is still focused writes its value when it is left.
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
        await settle();
      }
      await dynamicForm.form.trigger(settings.visible, { shouldFocus: true });
      await settle();
      const hasError = settings.visible.some(
        (name) => dynamicForm.form.getFieldState(name).invalid,
      );
      // The resolver also sees the prompt; only what is in this panel may keep it open.
      if (hasError) setProfessionalOpen(true);
      else setOpen(false);
    } finally {
      setValidating(false);
    }
  };
  if (!settings.visible.length) return null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        disabled={disabled}
        render={
          <Button
            type="button"
            variant="outline"
            className="text-subhead font-medium"
          />
        }
      >
        <SlidersHorizontalIcon aria-hidden="true" />
        {t("pages.generation.image.studio.optionalSettings")}
        {changedCount > 0 ? (
          <Badge
            size="sm"
            aria-label={t(
              "pages.generation.image.studio.settings.changedCount",
              { count: changedCount },
            )}
          >
            {changedCount.toLocaleString("fa-IR")}
          </Badge>
        ) : null}
      </SheetTrigger>
      <SheetContent
        side={mobile ? "bottom" : "inline-end"}
        detent="full"
        scrim={mobile}
        closeLabel={t("pages.generation.image.studio.settings.close")}
      >
        <SheetHeader>
          <SheetTitle>
            {t("pages.generation.image.studio.optionalSettings")}
          </SheetTitle>
          <SheetDescription className="text-footnote">
            {modelName ? (
              <bdi dir="ltr" className="block text-start font-medium">
                {modelName}
              </bdi>
            ) : null}
            {t("pages.generation.image.studio.settingsHelp")}
          </SheetDescription>
        </SheetHeader>
        <SheetBody>
          <SettingsFields
            dynamicForm={dynamicForm}
            settings={settings}
            disabled={disabled || validating}
            professionalOpen={professionalOpen}
            onProfessionalOpenChange={setProfessionalOpen}
          />
        </SheetBody>
        <SheetFooter>
          <p className="text-caption text-muted-foreground">
            {t("pages.generation.image.studio.settings.liveHint")}
          </p>
          <div className="flex items-center justify-between gap-group">
            <Button
              type="button"
              variant="plain"
              disabled={disabled || validating || !changedCount}
              onClick={settings.reset}
            >
              <RotateCcwIcon aria-hidden="true" />
              {t("pages.generation.image.studio.settings.reset")}
            </Button>
            <Button
              type="button"
              variant="tinted"
              disabled={disabled || validating}
              // The press must not leave the field first, or its error would move the button away.
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => void confirm()}
            >
              <CheckIcon aria-hidden="true" />
              {t("pages.generation.image.studio.settings.confirm")}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
