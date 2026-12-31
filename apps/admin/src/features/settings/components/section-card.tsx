import { useState } from "react";
import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@perpix/ui/components/card";
import { useAppTranslate } from "@/hooks";
import { useSettingsActions } from "../hooks/use-settings";
import { changedValues, toPhone, type Draft } from "../model/changes";
import type { ServiceSettings } from "../services/settings-api";
import { SettingInput } from "./setting-input";

const addresses = ["url", "endpoint"];

export function SectionCard({ section }: { section: ServiceSettings }) {
  const { t } = useAppTranslate();
  const { save, check } = useSettingsActions(section.name);
  const [draft, setDraft] = useState<Draft>({});
  const [phone, setPhone] = useState("");
  const fields = section.fields ?? [];
  const changes = changedValues(fields, draft);
  const isChanged = Object.keys(changes).length > 0;
  const isBusy = save.isPending || check.isPending;
  const needsPhone = section.name === "sms";
  const isMoved = fields.some(
    (field) =>
      addresses.includes(field.name) && field.is_set && field.name in changes,
  );
  const titleId = `settings-${section.name}`;

  return (
    <Card render={<section aria-labelledby={titleId} />} padding="lg">
      <CardHeader>
        <CardTitle as="h2" id={titleId} className="flex items-center gap-2">
          {t(`serviceSettings.sections.${section.name}.title`)}
          <Badge variant={section.is_stored ? "success" : "subtle"}>
            {t(
              section.is_stored
                ? "serviceSettings.stored"
                : "serviceSettings.notStored",
            )}
          </Badge>
        </CardTitle>
        <CardDescription>
          {t(`serviceSettings.sections.${section.name}.description`)}
        </CardDescription>
      </CardHeader>
      <form
        noValidate
        aria-busy={isBusy}
        className="flex flex-col gap-block"
        onSubmit={(event) => {
          event.preventDefault();
          if (isBusy || !isChanged) return;
          check.reset();
          save.mutate(changes, { onSuccess: () => setDraft({}) });
        }}
      >
        {fields.map((field) => (
          <SettingInput
            key={field.name}
            section={section.name}
            field={field}
            value={draft[field.name]}
            disabled={isBusy}
            onChange={(value) => {
              check.reset();
              setDraft((current) => ({ ...current, [field.name]: value }));
            }}
          />
        ))}
        {isMoved && (
          <Alert variant="warning">
            <AlertDescription>
              {t("serviceSettings.secretsAgain")}
              {section.name === "storage" &&
                ` ${t("serviceSettings.filesStay")}`}
            </AlertDescription>
          </Alert>
        )}
        {section.applies_after_restart && (
          <Alert role="note">
            <AlertDescription>
              {t("serviceSettings.afterRestart")}
            </AlertDescription>
          </Alert>
        )}
        {section.can_check && needsPhone && (
          <SettingInput
            section={section.name}
            field={{
              name: "test_phone",
              kind: "text",
              is_secret: false,
              is_required: false,
              is_set: false,
              value: "",
            }}
            value={phone}
            disabled={isBusy}
            onChange={setPhone}
          />
        )}
        {check.isSuccess && (
          <Alert variant="success">
            <AlertDescription>
              {t(`serviceSettings.sections.${section.name}.checked`)}
            </AlertDescription>
          </Alert>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          {section.can_check && (
            <Button
              type="button"
              variant="tinted"
              disabled={isBusy || (needsPhone && !phone.trim())}
              onClick={() =>
                check.mutate({
                  values: changes,
                  target: needsPhone ? toPhone(phone) : undefined,
                })
              }
            >
              {t(
                check.isPending
                  ? "serviceSettings.checking"
                  : "serviceSettings.check",
              )}
            </Button>
          )}
          <Button type="submit" disabled={isBusy || !isChanged}>
            {t(
              save.isPending
                ? "serviceSettings.saving"
                : "serviceSettings.save",
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
}
