import type { ReactNode } from "react";
import {
  MinusIcon,
  PlusIcon,
  BanIcon,
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Slider } from "@perpix/ui/components/slider";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { useBrand } from "../../components/brand/use-brand";
import { LookPicker } from "../../components/look-picker";
import { ResponsivePanel } from "../../components/responsive-panel";
import { textLook } from "../../model/look";
import { PALETTE, PALETTE_NAMES } from "../../model/palette";
import { CaptionFontPicker } from "../caption/caption-font-picker";
import { ColorRow } from "../caption/style-panel/color-row";
import { SwitchRow } from "../caption/style-panel/switch-row";
import { alignPatch, sideOf } from "./align";
import { FONT_NAME, isRtl } from "./text-layout";
import {
  MAX_FONT_SIZE,
  MIN_FONT_SIZE,
  heightFor,
  type TextObject,
} from "./text-model";
import { ColorInput } from "../../components/color-input";

const SIZE_STEP = 1.15;
const MAX_STROKE = 16;
const WEIGHTS = { light: 300, regular: 400, bold: 800 } as const;
const ALIGNS = [
  { value: "left", Icon: AlignLeftIcon },
  { value: "center", Icon: AlignCenterIcon },
  { value: "right", Icon: AlignRightIcon },
] as const;

interface TextAppearancePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  object: TextObject;
  /** With a `key`, a run of changes from a slider or the colour picker is undone as one step. */
  onChange: (patch: Partial<TextObject>, key?: string) => void;
}

function Section({
  title,
  dir,
  children,
}: {
  title: string;
  /** For a row that stands for the screen's own sides, not the reading order. */
  dir?: "ltr";
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-subhead font-semibold">{title}</h3>
      <div dir={dir} className="flex flex-wrap gap-2">
        {children}
      </div>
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
  const rtl = isRtl(object.text);
  const align = sideOf(object, rtl);
  const { kit } = useBrand(open);
  // A colour picked by hand replaces what the look did to it.
  const inked = (color: string) => ({
    color,
    fx: object.fx && { ...object.fx, ink2: undefined },
  });
  const behind = (highlight: string | undefined) => ({
    highlight,
    fx: object.fx && {
      ...object.fx,
      fill2: undefined,
      glass: undefined,
      sticker: undefined,
    },
  });

  const setFontSize = (nextSize: number, key?: string) => {
    const fontSize = Math.min(
      MAX_FONT_SIZE,
      Math.max(MIN_FONT_SIZE, Math.round(nextSize)),
    );
    onChange(
      {
        fontSize,
        height: heightFor(
          object.text,
          fontSize,
          object.width,
          object.weight,
          object.fontFamily,
        ),
      },
      key,
    );
  };

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      detent="half"
      keepsCanvas
      title={t("features.studio.textAppearance.title")}
      closeLabel={t("features.studio.close")}
      footer={
        <Button variant="tinted" onClick={() => onOpenChange(false)}>
          {t("features.studio.caption.done")}
        </Button>
      }
    >
      <div className="flex flex-col gap-block">
        <LookPicker
          value={object.look}
          brand={kit?.colors}
          onPick={(id) => onChange(textLook(id, kit?.colors))}
        />
        <div className="flex flex-col gap-group rounded-card glass-flat p-inset">
          <div className="flex items-center justify-between gap-3">
            <Typography variant="subhead" weight="semibold">
              {t("features.studio.textAppearance.size")}
            </Typography>
            <div className="flex items-center gap-2">
              <Button
                size="icon-sm"
                variant="outline"
                aria-label={t("features.studio.editor.smallerText")}
                onClick={() => setFontSize(object.fontSize / SIZE_STEP)}
              >
                <MinusIcon aria-hidden />
              </Button>
              <Typography
                render={<output />}
                variant="subhead"
                numeric
                className="min-w-10 text-center"
              >
                {object.fontSize}
              </Typography>
              <Button
                size="icon-sm"
                variant="outline"
                aria-label={t("features.studio.editor.biggerText")}
                onClick={() => setFontSize(object.fontSize * SIZE_STEP)}
              >
                <PlusIcon aria-hidden />
              </Button>
            </div>
          </div>
          <Slider
            aria-label={t("features.studio.textAppearance.size")}
            min={MIN_FONT_SIZE}
            max={MAX_FONT_SIZE}
            step={2}
            value={Math.min(
              MAX_FONT_SIZE,
              Math.max(MIN_FONT_SIZE, object.fontSize),
            )}
            onValueChange={(value) =>
              setFontSize(
                Array.isArray(value) ? (value[0] ?? object.fontSize) : value,
                "size",
              )
            }
          />
        </div>

        <CaptionFontPicker
          family={object.fontFamily ?? FONT_NAME}
          onSelect={(fontFamily) =>
            onChange({
              fontFamily,
              height: heightFor(
                object.text,
                object.fontSize,
                object.width,
                object.weight,
                fontFamily,
              ),
            })
          }
        />

        <Section title={t("features.studio.editor.color")}>
          {PALETTE_NAMES.map((name) => (
            <Button
              key={name}
              size="icon-sm"
              variant="subtle"
              aria-pressed={object.color === PALETTE[name]}
              aria-label={t(`features.studio.colors.${name}`)}
              onClick={() => onChange(inked(PALETTE[name]))}
            >
              <span
                className="size-5 rounded-full border border-foreground/20"
                style={{ backgroundColor: PALETTE[name] }}
                aria-hidden
              />
            </Button>
          ))}
          <ColorInput
            value={object.color}
            aria-label={t("features.studio.background.custom")}
            onChange={(event) => onChange(inked(event.target.value), "color")}
          />
        </Section>

        <Section title={key("weight")}>
          {Object.entries(WEIGHTS).map(([name, value]) => (
            <Button
              key={name}
              variant="subtle"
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
                    object.fontFamily,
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

        <Section title={key("align")} dir="ltr">
          {ALIGNS.map(({ value, Icon }) => (
            <Button
              key={value}
              variant="subtle"
              aria-pressed={align === value}
              aria-label={key(`aligns.${value}`)}
              className="flex-1"
              onClick={() => onChange(alignPatch(value, rtl))}
            >
              <Icon aria-hidden />
            </Button>
          ))}
        </Section>

        <Section title={key("highlight")}>
          <Button
            size="icon-sm"
            variant="subtle"
            aria-pressed={!object.highlight}
            aria-label={key("none")}
            onClick={() => onChange(behind(undefined))}
          >
            <BanIcon aria-hidden />
          </Button>
          {PALETTE_NAMES.map((name) => (
            <Button
              key={name}
              size="icon-sm"
              variant="subtle"
              aria-pressed={object.highlight === PALETTE[name]}
              aria-label={`${key("highlight")} ${t(`features.studio.colors.${name}`)}`}
              onClick={() => onChange(behind(PALETTE[name]))}
            >
              <span
                className="size-5 rounded-full border border-foreground/20"
                style={{ backgroundColor: PALETTE[name] }}
                aria-hidden
              />
            </Button>
          ))}
        </Section>

        <div className="divide-y divide-border/50 rounded-card glass-flat">
          <ColorRow
            label={t("features.studio.caption.styleControls.strokeColor")}
            value={object.strokeColor ?? "#000000"}
            onChange={(strokeColor) => onChange({ strokeColor }, "strokeColor")}
          />
          <div className="flex flex-col gap-group p-inset">
            <Typography render={<span />} variant="subhead" weight="medium">
              {t("features.studio.caption.styleControls.strokeWidth")}
            </Typography>
            <Slider
              aria-label={t(
                "features.studio.caption.styleControls.strokeWidth",
              )}
              min={0}
              max={MAX_STROKE}
              step={1}
              value={Math.min(MAX_STROKE, Math.round(object.strokeWidth ?? 0))}
              onValueChange={(value) =>
                onChange(
                  {
                    strokeWidth: Array.isArray(value) ? (value[0] ?? 0) : value,
                  },
                  "strokeWidth",
                )
              }
            />
          </div>
          <SwitchRow
            label={t("features.studio.caption.styleControls.shadow")}
            hint={t("features.studio.caption.styleControls.shadowHint")}
            checked={Boolean(object.shadow)}
            onCheckedChange={(shadow) => onChange({ shadow })}
          />
        </div>
      </div>
    </ResponsivePanel>
  );
}
