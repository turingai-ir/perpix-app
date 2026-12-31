import { useState } from "react";
import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import { Field, FieldLabel } from "@perpix/ui/components/field";
import { Input } from "@perpix/ui/components/input";
import { SelectField } from "@perpix/ui/components/select";
import { Switch } from "@perpix/ui/components/switch";
import { useAppTranslate } from "@/hooks";
import {
  draftOf,
  planOf,
  UNITS,
  type ScheduleDraft,
  type Unit,
} from "../model/schedules";
import type { JobSchedule, SchedulePlan } from "../services/schedules-api";

interface ScheduleDialogProps {
  schedule: JobSchedule;
  name: string;
  isSaving: boolean;
  onClose: () => void;
  onSave: (plan: SchedulePlan) => void;
}

export function ScheduleDialog({
  schedule,
  name,
  isSaving,
  onClose,
  onSave,
}: ScheduleDialogProps) {
  const { t } = useAppTranslate();
  const [draft, setDraft] = useState(() => draftOf(schedule));
  const change = (changed: Partial<ScheduleDraft>) =>
    setDraft((before) => ({ ...before, ...changed }));
  const checked = planOf(schedule, draft);
  const isTurningOff = schedule.enabled && !draft.enabled;
  const isDaily =
    schedule.by_clock && Number(draft.amount) * UNITS[draft.unit] === UNITS.day;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent closeLabel={t("backgroundJobs.keep")}>
        <DialogHeader>
          <DialogTitle>{name}</DialogTitle>
          <DialogDescription>
            {t("backgroundJobs.schedules.applies")}
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (checked.plan) onSave(checked.plan);
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <label htmlFor="schedule-enabled" className="text-body">
              {t("backgroundJobs.schedules.enabled")}
            </label>
            <Switch
              id="schedule-enabled"
              checked={draft.enabled}
              onCheckedChange={(enabled) => change({ enabled })}
            />
          </div>
          {isTurningOff && (
            <Alert variant="destructive">
              <AlertDescription>
                {t(`backgroundJobs.schedules.off.${schedule.kind}`, {
                  defaultValue: t("backgroundJobs.schedules.offWarning"),
                })}
              </AlertDescription>
            </Alert>
          )}
          <Field>
            <FieldLabel htmlFor="schedule-amount">
              {t("backgroundJobs.schedules.period")}
            </FieldLabel>
            <div className="grid grid-cols-2 gap-2">
              <Input
                id="schedule-amount"
                dir="ltr"
                inputMode="numeric"
                value={draft.amount}
                onChange={(event) => change({ amount: event.target.value })}
              />
              <SelectField
                aria-label={t("backgroundJobs.schedules.unit")}
                value={draft.unit}
                onValueChange={(value) =>
                  value && change({ unit: value as Unit })
                }
                options={Object.keys(UNITS).map((unit) => ({
                  value: unit,
                  label: t(`backgroundJobs.schedules.units.${unit}`),
                }))}
                popupVariant="flat"
              />
            </div>
          </Field>
          {schedule.by_clock && (
            <Field>
              <FieldLabel htmlFor="schedule-at">
                {isDaily
                  ? t("backgroundJobs.schedules.time")
                  : t("backgroundJobs.schedules.offset")}
              </FieldLabel>
              <Input
                id="schedule-at"
                dir="ltr"
                type={isDaily ? "time" : "text"}
                inputMode={isDaily ? undefined : "numeric"}
                value={isDaily ? draft.time : draft.offset}
                onChange={(event) =>
                  change(
                    isDaily
                      ? { time: event.target.value }
                      : { offset: event.target.value },
                  )
                }
              />
            </Field>
          )}
          {checked.error && (
            <p role="alert" className="text-footnote text-destructive">
              {t(`backgroundJobs.schedules.errors.${checked.error}`)}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t("backgroundJobs.keep")}
            </Button>
            <Button
              type="submit"
              variant={isTurningOff ? "destructive" : "brand"}
              loading={isSaving}
              disabled={!checked.plan}
            >
              {isTurningOff
                ? t("backgroundJobs.schedules.turnOff")
                : t("backgroundJobs.schedules.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
