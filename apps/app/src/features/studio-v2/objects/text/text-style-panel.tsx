import type { ReactNode } from "react";
import {
  ProhibitIcon,
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
} from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { ResponsivePanel } from "../../components/responsive-panel";
import { PALETTE, PALETTE_NAMES } from "../../model/palette";
import type { TextObject } from "./text-model";

type Style = Pick<TextObject, "weight" | "align" | "highlight">;

interface TextStylePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  object: TextObject;
  onChange: (style: Style) => void;
}

const WEIGHTS = { light: 300, regular: 400, bold: 800 } as const;
// The page is right to left: the start of a line is on the right.
const ALIGNS = [
  { value: "start", Icon: TextAlignRightIcon },
  { value: "center", Icon: TextAlignCenterIcon },
  { value: "end", Icon: TextAlignLeftIcon },
] as const;

function Choice({
  pressed,
  label,
  onPick,
  children,
}: {
  pressed: boolean;
  label: string;
  onPick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      variant={pressed ? "tinted" : "subtle"}
      aria-pressed={pressed}
      aria-label={label}
      className="flex-1"
      onClick={onPick}
    >
      {children}
    </Button>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-headline font-semibold">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </section>
  );
}

/** How a text looks beyond its words and colour: its weight, where its lines sit, and a colour behind it. */
export function TextStylePanel({
  open,
  onOpenChange,
  object,
  onChange,
}: TextStylePanelProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studioV2.textStyle.${name}`);
  const weight = object.weight ?? WEIGHTS.regular;
  const align = object.align ?? "start";

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      title={key("title")}
      closeLabel={t("features.studioV2.close")}
      footer={
        <Button variant="subtle" onClick={() => onOpenChange(false)}>
          {t("features.studioV2.close")}
        </Button>
      }
    >
      <div className="flex flex-col gap-block">
        <Section title={key("weight")}>
          {Object.entries(WEIGHTS).map(([name, value]) => (
            <Choice
              key={name}
              pressed={weight === value}
              label={key(`weights.${name}`)}
              onPick={() => onChange({ weight: value })}
            >
              <span style={{ fontWeight: value }}>
                {key(`weights.${name}`)}
              </span>
            </Choice>
          ))}
        </Section>
        <Section title={key("align")}>
          {ALIGNS.map(({ value, Icon }) => (
            <Choice
              key={value}
              pressed={align === value}
              label={key(`aligns.${value}`)}
              onPick={() => onChange({ align: value })}
            >
              <Icon aria-hidden />
            </Choice>
          ))}
        </Section>
        <Section title={key("highlight")}>
          <Choice
            pressed={!object.highlight}
            label={key("none")}
            onPick={() => onChange({ highlight: undefined })}
          >
            <ProhibitIcon aria-hidden />
          </Choice>
          {PALETTE_NAMES.map((name) => (
            <Choice
              key={name}
              pressed={object.highlight === PALETTE[name]}
              label={`${key("highlight")} ${t(`features.studioV2.colors.${name}`)}`}
              onPick={() => onChange({ highlight: PALETTE[name] })}
            >
              <span
                className="size-5 rounded-full border border-foreground/20"
                style={{ backgroundColor: PALETTE[name] }}
                aria-hidden
              />
            </Choice>
          ))}
        </Section>
      </div>
    </ResponsivePanel>
  );
}
