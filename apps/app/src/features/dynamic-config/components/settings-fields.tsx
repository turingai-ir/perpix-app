import { useEffect } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@perpix/ui/components/accordion";
import { Badge } from "@perpix/ui/components/badge";
import { useAppTranslate } from "@/shared/hooks";
import type { useConfigSettings } from "../hooks/use-config-settings";
import type { DynamicConfigForm } from "../model/field-types";
import { DynamicPromptConfigField } from "./dynamic-config-field";
import { SettingHelpPopover } from "./setting-help-popover";

const PROFESSIONAL = "professional";
const STUDIO = "pages.generation.image.studio";

/** The everyday settings in view, and the ones that need knowing behind one press. */
export function SettingsFields({
  dynamicForm,
  settings,
  disabled,
  professionalOpen,
  onProfessionalOpenChange,
}: {
  dynamicForm: DynamicConfigForm;
  settings: ReturnType<typeof useConfigSettings>;
  disabled?: boolean;
  professionalOpen: boolean;
  onProfessionalOpenChange: (open: boolean) => void;
}) {
  const { t } = useAppTranslate();
  const firstProfessionalError = settings.professional.find(
    (name) => settings.errors[name],
  );
  useEffect(() => {
    if (firstProfessionalError) {
      dynamicForm.form.setFocus(firstProfessionalError);
    }
  }, [firstProfessionalError, dynamicForm.form]);
  const isOpen = professionalOpen || Boolean(firstProfessionalError);

  const renderFields = (names: readonly string[], professional = false) =>
    names.map((name) => {
      const meta = dynamicForm.getFieldMeta(name);
      const changed = settings.changed.includes(name);
      const label = t(`${STUDIO}.fields.${name}`, {
        defaultValue: t(`common.dynamicConfig.fields.${name}`, {
          defaultValue: meta?.title ?? name,
        }),
      });
      const hint = t(`${STUDIO}.hints.${name}`, {
        defaultValue: meta?.hint ?? "",
      });
      const hasHelp = professional && Boolean(hint);
      return (
        <div
          key={name}
          data-setting={name}
          data-changed={changed || undefined}
          className="flex flex-col gap-1"
        >
          <DynamicPromptConfigField
            dynamicForm={dynamicForm}
            fieldName={name}
            label={label}
            hint={professional ? undefined : hint}
            disabled={disabled}
          />
          {changed || hasHelp ? (
            <div className="flex items-center justify-between gap-group">
              {hasHelp ? (
                <SettingHelpPopover label={label} hint={hint} />
              ) : null}
              {changed ? (
                <Badge variant="outline" size="sm" className="ms-auto">
                  {t(`${STUDIO}.settings.changed`)}
                </Badge>
              ) : null}
            </div>
          ) : null}
        </div>
      );
    });

  return (
    <div className="flex flex-col gap-section py-2">
      {settings.basic.length > 0 ? (
        <section
          aria-label={t(`${STUDIO}.settings.basic`)}
          className="flex flex-col gap-section"
        >
          {renderFields(settings.basic)}
        </section>
      ) : null}
      {settings.professional.length > 0 ? (
        <Accordion
          variant="glass"
          value={isOpen ? [PROFESSIONAL] : []}
          onValueChange={(value) =>
            onProfessionalOpenChange(value.includes(PROFESSIONAL))
          }
        >
          <AccordionItem value={PROFESSIONAL}>
            <AccordionTrigger>
              {t(`${STUDIO}.settings.professional`)}
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col gap-section text-foreground">
                <p className="text-caption text-muted-foreground">
                  {t(`${STUDIO}.settings.professionalHint`)}
                </p>
                {renderFields(settings.professional, true)}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ) : null}
    </div>
  );
}
