import { useState } from "react";
import { PipetteIcon, RotateCcwIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import {
  BRAND_COLOR_PRESETS,
  DEFAULT_BRAND_COLORS,
  normalizeHexColor,
} from "../../model/brand-colors";
import { ColorInput } from "../color-input";
import type { ReadyForm } from "./use-ready-form";

function HexColorCard({
  name,
  title,
  hint,
  value,
  badgeInk,
  badgeText,
  hexLabel,
  invalidText,
  onCommit,
}: {
  name: "primary" | "accent";
  title: string;
  hint: string;
  value: string;
  badgeInk?: string;
  badgeText?: string;
  hexLabel: string;
  invalidText: string;
  onCommit: (hex: string) => void;
}) {
  const [draftText, setDraftText] = useState<string | null>(null);
  const shown = draftText ?? value;
  const invalid =
    draftText !== null &&
    draftText.trim().length > 0 &&
    normalizeHexColor(draftText) === null;

  const handleTextChange = (next: string) => {
    const parsed = normalizeHexColor(next);
    if (parsed) {
      setDraftText(null);
      onCommit(parsed);
    } else {
      setDraftText(next);
    }
  };

  return (
    <div className="flex flex-col gap-2 rounded-card border border-border/70 bg-background/40 p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <Typography variant="subhead" weight="semibold">
            {title}
          </Typography>
          <Typography variant="caption" tone="muted">
            {hint}
          </Typography>
        </div>
        {name === "primary" && badgeInk && badgeText ? (
          <span
            className="shrink-0 rounded-full px-2 py-1 text-caption font-semibold"
            style={{ backgroundColor: value, color: badgeInk }}
          >
            {badgeText}
          </span>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        <ColorInput
          value={value}
          aria-label={title}
          className="h-10 w-12 shrink-0"
          onChange={(event) => onCommit(event.target.value)}
        />
        <div className="min-w-0 flex-1">
          <Input
            size="sm"
            dir="ltr"
            maxLength={7}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-label={hexLabel}
            value={shown}
            error={invalid}
            errorText={invalid ? invalidText : undefined}
            onBlur={() => setDraftText(null)}
            onChange={(event) => handleTextChange(event.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

/** Always-visible brand colour editor with presets, hex codes, logo extraction and reset. */
export function BrandColorsEditor({ form }: { form: ReadyForm }) {
  const { t } = useAppTranslate();
  const key = (name: string, values?: Record<string, string>) =>
    t(`features.studio.brand.${name}`, values);
  const { colors, logo } = form.draft;
  const isDefault =
    colors.primary.toLowerCase() === DEFAULT_BRAND_COLORS.primary &&
    colors.accent.toLowerCase() === DEFAULT_BRAND_COLORS.accent;

  const extract = async () => {
    const found = await form.extractLogoColors();
    if (found) toast.success(key("colorsExtracted"));
    else toast.warning(key("colorsNotFound"));
  };

  return (
    <fieldset className="flex flex-col gap-group rounded-card glass-flat p-inset">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <legend className="text-subhead font-semibold">{key("colors")}</legend>
        <div className="flex flex-wrap items-center gap-1">
          {logo ? (
            <Button
              size="xs"
              variant="outline"
              loading={form.extracting}
              disabled={form.extracting}
              onClick={() => void extract()}
            >
              <PipetteIcon aria-hidden />
              {key("extractColors")}
            </Button>
          ) : null}
          {!isDefault ? (
            <Button size="xs" variant="plain" onClick={form.resetColors}>
              <RotateCcwIcon aria-hidden />
              {key("resetColors")}
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 *:min-w-0 sm:grid-cols-2">
        <HexColorCard
          name="primary"
          title={key("primary")}
          hint={key("primaryHint")}
          value={colors.primary}
          badgeInk={colors.onPrimary}
          badgeText={key("contrastSample")}
          hexLabel={key("hexLabel", { name: key("primary") })}
          invalidText={key("hexInvalid")}
          onCommit={(hex) => form.setColor("primary", hex)}
        />
        <HexColorCard
          name="accent"
          title={key("accent")}
          hint={key("accentHint")}
          value={colors.accent}
          hexLabel={key("hexLabel", { name: key("accent") })}
          invalidText={key("hexInvalid")}
          onCommit={(hex) => form.setColor("accent", hex)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Typography variant="footnote" weight="medium" tone="muted">
          {key("colorPresets")}
        </Typography>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {BRAND_COLOR_PRESETS.map((preset) => {
            const active =
              colors.primary.toLowerCase() === preset.colors.primary &&
              colors.accent.toLowerCase() === preset.colors.accent;
            return (
              <Button
                key={preset.id}
                variant="subtle"
                shape="rounded"
                size="sm"
                aria-pressed={active}
                aria-label={key(`presets.${preset.id}`)}
                className="h-10 w-full justify-center gap-0 overflow-hidden p-0"
                onClick={() => form.applyColors(preset.colors)}
              >
                <span
                  aria-hidden
                  className="h-full flex-1"
                  style={{ backgroundColor: preset.colors.primary }}
                />
                <span
                  aria-hidden
                  className="h-full w-4 shrink-0"
                  style={{ backgroundColor: preset.colors.accent }}
                />
              </Button>
            );
          })}
        </div>
      </div>
    </fieldset>
  );
}
