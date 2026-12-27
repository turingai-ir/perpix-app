import { Textarea } from "@perpix/ui/components/textarea";
import { useMemo, useState } from "react";
import { toast } from "@perpix/ui/components/toast";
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
import { officialRatesFromMeta, usdPerMillion } from "../../model/llm-pricing";
import {
  importBlocker,
  parseModelImport,
  type ModelImportPlan,
} from "../../model/model-import";
import {
  runModelImport,
  type ImportStep,
} from "../../services/model-import-service";

interface AiModelImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDone: () => void;
}

function PlanSummary({ plan }: { plan: ModelImportPlan }) {
  const official = officialRatesFromMeta(plan.model.meta);
  return (
    <div className="space-y-1 text-footnote text-muted-foreground">
      <p dir="ltr">
        {plan.model.name} ·{" "}
        {plan.providers
          .map((p) =>
            p.pricing ? `${p.name} (LLM: ${p.pricing.upstream_model})` : p.name,
          )
          .join(", ")}
      </p>
      {official && (
        <p className="tabular-nums">
          قیمت رسمی شرکت سازنده:{" "}
          <bdi dir="ltr">
            {usdPerMillion(official.input)} in /{" "}
            {usdPerMillion(official.output)} out
          </bdi>{" "}
          (هر ۱M توکن)
        </p>
      )}
    </div>
  );
}

/** Applies a model fixture (the `update_models` JSON) from the panel; UUIDs are typed beside the JSON, not inside it. */
export function AiModelImportDialog({
  open,
  onOpenChange,
  onDone,
}: AiModelImportDialogProps) {
  const [text, setText] = useState("");
  const [modelUuid, setModelUuid] = useState("");
  const [providerUuids, setProviderUuids] = useState<Record<string, string>>(
    {},
  );
  const [steps, setSteps] = useState<ImportStep[]>([]);
  const [running, setRunning] = useState(false);

  const parsed = useMemo(
    () => (text.trim() ? parseModelImport(text) : null),
    [text],
  );
  const plan = parsed?.ok ? parsed.plan : null;
  const blocker = plan ? importBlocker(plan, modelUuid, providerUuids) : null;

  const apply = async () => {
    if (!plan) return;
    setSteps([]);
    setRunning(true);
    const ok = await runModelImport(
      plan,
      { modelUuid, providerUuids },
      (step) => setSteps((current) => [...current, step]),
    );
    setRunning(false);
    onDone();
    if (ok) toast.success("مدل با موفقیت اعمال شد.");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="full" closeLabel="بستن">
        <DialogHeader>
          <DialogTitle>وارد کردن مدل از JSON</DialogTitle>
          <DialogDescription>
            همان فایل fixture اسکریپت update_models را بچسبانید. UUIDها را جدا
            وارد کنید؛ UUID مدل خالی باشد مدل جدید ساخته می‌شود.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          className="h-56 font-mono text-footnote"
          dir="ltr"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="JSON مدل"
          spellCheck={false}
        />
        {parsed && !parsed.ok && (
          <p role="alert" className="text-body text-destructive">
            {parsed.error}
          </p>
        )}
        {plan && (
          <div className="space-y-3">
            <PlanSummary plan={plan} />
            <label className="block space-y-1 text-body">
              <span>UUID مدل (اختیاری)</span>
              <Input
                dir="ltr"
                value={modelUuid}
                onChange={(e) => setModelUuid(e.target.value)}
              />
            </label>
            {plan.providers.map((provider) => (
              <label key={provider.name} className="block space-y-1 text-body">
                <span>UUID ارائه‌دهنده {provider.name}</span>
                <Input
                  dir="ltr"
                  value={providerUuids[provider.name] ?? ""}
                  onChange={(e) =>
                    setProviderUuids((current) => ({
                      ...current,
                      [provider.name]: e.target.value,
                    }))
                  }
                />
              </label>
            ))}
            {blocker && (
              <p className="text-footnote text-muted-foreground">{blocker}</p>
            )}
          </div>
        )}
        {steps.length > 0 && (
          <ul className="space-y-1 text-body" aria-live="polite">
            {steps.map((step) => (
              <li
                key={step.label}
                className={step.ok ? "text-foreground" : "text-destructive"}
              >
                {step.ok ? "✓" : "✕"} {step.label}
                {step.detail ? ` — ${step.detail}` : ""}
              </li>
            ))}
          </ul>
        )}
        <DialogFooter>
          <Button
            variant="tinted"
            disabled={!plan || blocker !== null || running}
            onClick={() => void apply()}
          >
            {running ? "در حال اعمال..." : "اعمال"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
