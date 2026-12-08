import type { ReactNode } from "react";
import {
  MinusIcon,
  PlusIcon,
  ProhibitIcon,
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
} from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { ResponsivePanel } from "../../components/responsive-panel";
import { PALETTE, PALETTE_NAMES } from "../../model/palette";
import {
  MAX_FONT_SIZE,
  MIN_FONT_SIZE,
  heightFor,
  type TextObject,
} from "./text-model";

const SIZE_STEP = 1.15;
const WEIGHTS = { light: 300, regular: 400, bold: 800 } as const;
const ALIGNS = [
  { value: "start", Icon: TextAlignRightIcon },
  { value: "center", Icon: TextAlignCenterIcon },
  { value: "end", Icon: TextAlignLeftIcon },
] as const;

interface TextAppearancePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  object: TextObject;
  onChange: (patch: Partial<TextObject>) => void;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-subhead font-semibold">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </section>
  );
}

/** Consolidated text appearance controls: size, colour, weight, alignment, and highlight. */
export function TextAppearancePanel({
  open,
  onOpenChange,
  object,
  onChange,
}: TextAppearancePanelProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.textStyle.${name}`);
  const weight = object.weight ?? WEIGHTS.regular;
  const align = object.align ?? "start";

  const resize = (factor: number) => {
    const fontSize = Math.min(
      MAX_FONT_SIZE,
      Math.max(MIN_FONT_SIZE, Math.round(object.fontSize * factor)),
    );
    onChange({
      fontSize,
      height: heightFor(object.text, fontSize, object.width, object.weight),
    });
  };

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      detent="half"
      title={t("features.studio.textAppearance.title")}
      closeLabel={t("features.studio.close")}
      footer={
        <Button variant="tinted" onClick={() => onOpenChange(false)}>
          {t("features.studio.caption.done")}
        </Button>
      }
    >
      <div className="flex flex-col gap-block">
        <div className="flex items-center justify-between gap-3">
          <Typography variant="subhead" weight="semibold">
            {t("features.studio.textAppearance.size")}
          </Typography>
          <div className="flex items-center gap-2">
            <Button
              size="icon-sm"
              variant="outline"
              aria-label={t("features.studio.editor.smallerText")}
              onClick={() => resize(1 / SIZE_STEP)}
            >
              <MinusIcon aria-hidden />
            </Button>
            <Typography
              render={<output />}
              variant="subhead"
              weight="medium"
              numeric
              className="min-w-10 text-center"
            >
              {object.fontSize}
            </Typography>
            <Button
              size="icon-sm"
              variant="outline"
              aria-label={t("features.studio.editor.biggerText")}
              onClick={() => resize(SIZE_STEP)}
            >
              <PlusIcon aria-hidden />
            </Button>
          </div>
        </div>

        <Section title={t("features.studio.editor.color")}>
          {PALETTE_NAMES.map((name) => (
            <Button
              key={name}
              size="icon-sm"
              variant={object.color === PALETTE[name] ? "tinted" : "subtle"}
              aria-pressed={object.color === PALETTE[name]}
              aria-label={t(`features.studio.colors.${name}`)}
              onClick={() => onChange({ color: PALETTE[name] })}
            >
              <span
                className="size-5 rounded-full border border-foreground/20"
                style={{ backgroundColor: PALETTE[name] }}
                aria-hidden
              />
            </Button>
          ))}
          <input
            type="color"
            value={object.color}
            aria-label={t("features.studio.background.custom")}
            className="h-8 w-12 cursor-pointer rounded-control"
            onChange={(event) => onChange({ color: event.target.value })}
          />
        </Section>

        <Section title={key("weight")}>
          {Object.entries(WEIGHTS).map(([name, value]) => (
            <Button
              key={name}
              variant={weight === value ? "tinted" : "subtle"}
              aria-pressed={weight === value}
              className="flex-1"
              onClick={() =>
                onChange({
                  weight: value,
                  height: heightFor(
                    object.text,
                    object.fontSize,
                    object.width,
                    value,
                  ),
                })
              }
            >
              <span style={{ fontWeight: value }}>
                {key(`weights.${name}`)}
              </span>
            </Button>
          ))}
        </Section>

        <Section title={key("align")}>
          {ALIGNS.map(({ value, Icon }) => (
            <Button
              key={value}
              variant={align === value ? "tinted" : "subtle"}
              aria-pressed={align === value}
              aria-label={key(`aligns.${value}`)}
              className="flex-1"
              onClick={() => onChange({ align: value })}
            >
              <Icon aria-hidden />
            </Button>
          ))}
        </Section>

        <Section title={key("highlight")}>
          <Button
            size="icon-sm"
            variant={!object.highlight ? "tinted" : "subtle"}
            aria-pressed={!object.highlight}
            aria-label={key("none")}
            onClick={() => onChange({ highlight: undefined })}
          >
            <ProhibitIcon aria-hidden />
          </Button>
          {PALETTE_NAMES.map((name) => (
            <Button
              key={name}
              size="icon-sm"
              variant={object.highlight === PALETTE[name] ? "tinted" : "subtle"}
              aria-pressed={object.highlight === PALETTE[name]}
              aria-label={`${key("highlight")} ${t(`features.studio.colors.${name}`)}`}
              onClick={() => onChange({ highlight: PALETTE[name] })}
            >
              <span
                className="size-5 rounded-full border border-foreground/20"
                style={{ backgroundColor: PALETTE[name] }}
                aria-hidden
              />
            </Button>
          ))}
        </Section>
      </div>
    </ResponsivePanel>
  );
}
