import { SparklesIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import type { ExportLimits } from "@/features/pricing";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";
import type { ExportGate } from "../model/export-gate";
import { useLengthText } from "../hooks/use-length-text";

interface ExportPlanNoticeProps {
  gate: ExportGate;
  /** What the user's plan allows; null while it is not known. */
  limits: ExportLimits | null;
  /** What a paid plan allows; null when the user pays, or nothing may be sold here. */
  paid: ExportLimits | null;
  onUpgrade: () => void;
}

/**
 * What the plan means for this video, said before it is made: what is left today, that only the start of a long
 * design is made, and what a paid plan gives instead. It never stands in the way of editing.
 */
export function ExportPlanNotice({
  gate,
  limits,
  paid,
  onUpgrade,
}: ExportPlanNoticeProps) {
  const { t } = useAppTranslate();
  const key = (name: string, params?: Record<string, string>) =>
    t(`features.studio.export.plan.${name}`, params);
  const lengthText = useLengthText();
  const describe = ({ maxSeconds, perDay }: ExportLimits) =>
    [
      maxSeconds === null
        ? key("anyLength")
        : key("length", { length: lengthText(maxSeconds) }),
      perDay === null
        ? key("anyCount")
        : key("count", { count: formatCount(perDay) }),
    ].join(" · ");
  if (!limits || (!paid && !gate.spent && gate.cutTo === null)) return null;

  return (
    <Card variant="subtle" padding="sm" className="gap-2">
      {gate.spent ? (
        <Typography variant="subhead" tone="warning" role="alert">
          {key("spent")}
        </Typography>
      ) : null}
      {!gate.spent && gate.cutTo !== null ? (
        <Typography variant="subhead" tone="warning" role="alert">
          {key("cut", { length: lengthText(gate.cutTo) })}
        </Typography>
      ) : null}
      {!gate.spent && gate.left !== null ? (
        <Typography variant="footnote" tone="muted">
          {key("left", { count: formatCount(gate.left) })}
        </Typography>
      ) : null}
      {paid ? (
        <>
          <Typography variant="footnote" tone="muted">
            {key("free", { limits: describe(limits) })}
          </Typography>
          <Typography variant="footnote" weight="medium">
            {key("paid", { limits: describe(paid) })}
          </Typography>
          <Button
            variant="tinted"
            size="sm"
            className="self-start"
            onClick={onUpgrade}
          >
            <SparklesIcon aria-hidden />
            {key("upgrade")}
          </Button>
        </>
      ) : null}
    </Card>
  );
}
