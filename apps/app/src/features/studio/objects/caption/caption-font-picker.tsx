import { useEffect, useRef, useState } from "react";
import {
  PlusIcon,
  Trash2Icon,
  TriangleAlertIcon,
} from "@animateicons/react/lucide";

import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { Button } from "@perpix/ui/components/button";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { useUserFonts } from "../../hooks/use-user-fonts";
import { FONT_ACCEPT, isUserFont } from "../../model/user-font";
import { FontRejected } from "../../storage/font-library";
import {
  ensureStudioFontsLoaded,
  isStudioFont,
  STUDIO_SAMPLE_FONTS,
} from "./studio-fonts";

/** The font every caption starts with: the one PerPix ships. */
const BUILT_IN = "Dastkhat";
const SAMPLE = "آابپ Aa";

interface CaptionFontPickerProps {
  /** The family the caption draws with now. */
  family: string;
  onSelect: (family: string) => void;
  /** "scroll" keeps one horizontal row (default); "wrap" displays all fonts together without clipping. */
  layout?: "scroll" | "wrap";
}

/**
 * The caption's font, one row at the top of its style sheet: the font PerPix ships, the user's own fonts, and a
 * chip to bring another. A font stays on this device; nothing of it is sent anywhere.
 */
export function CaptionFontPicker({
  family,
  onSelect,
  layout = "scroll",
}: CaptionFontPickerProps) {
  const { t } = useAppTranslate();
  const { fonts, add, remove } = useUserFonts();
  const picker = useRef<HTMLInputElement>(null);
  const [adding, setAdding] = useState(false);
  const key = (name: string, values?: Record<string, string | number>) =>
    t(`features.studio.font.${name}`, values);

  useEffect(() => {
    void ensureStudioFontsLoaded();
  }, []);

  const own = fonts ?? [];
  const known =
    family === BUILT_IN ||
    isStudioFont(family) ||
    own.some((font) => font.family === family);
  // A font of the library this device no longer has (the design was made elsewhere): said, with the way back.
  const missing = isUserFont(family) && fonts !== null && !known;
  // A preset's font that is not here (a system font): shown as it is, so the row says what is in use.
  const system =
    !isUserFont(family) && family !== BUILT_IN && !isStudioFont(family);

  const bring = async (file: File | undefined) => {
    if (!file) return;
    setAdding(true);
    try {
      onSelect((await add(file)).family);
      toast.success(key("added"));
    } catch (error) {
      const reason = error instanceof FontRejected ? error.reason : "broken";
      toast.error(key(`problems.${reason}`));
    } finally {
      setAdding(false);
    }
  };

  const chip = (name: string, chipFamily: string, removable?: boolean) => (
    <div key={chipFamily} className="flex shrink-0 items-center gap-1">
      <Button
        size="sm"
        shape="pill"
        variant="outline"
        aria-pressed={family === chipFamily}
        onClick={() => onSelect(chipFamily)}
      >
        <span style={{ fontFamily: chipFamily }}>{name}</span>
        <span
          aria-hidden
          className="opacity-75"
          style={{ fontFamily: chipFamily }}
        >
          {SAMPLE}
        </span>
      </Button>
      {removable ? (
        <Button
          size="icon-sm"
          shape="pill"
          variant="plain"
          aria-label={key("remove", { name })}
          onClick={() => void remove(chipFamily)}
        >
          <Trash2Icon aria-hidden />
        </Button>
      ) : null}
    </div>
  );

  const items = (
    <>
      {system ? chip(family, family) : null}
      {chip(key("default"), BUILT_IN)}
      {STUDIO_SAMPLE_FONTS.map((font) => chip(font.label, font.family))}
      {own.map((font) => chip(font.name, font.family, true))}
      <Button
        size="sm"
        shape="pill"
        variant="outline"
        className="shrink-0 border-dashed"
        disabled={adding}
        loading={adding}
        onClick={() => picker.current?.click()}
      >
        <PlusIcon aria-hidden />
        {key("add")}
      </Button>
      <input
        ref={picker}
        type="file"
        accept={FONT_ACCEPT}
        hidden
        data-testid="caption-font-input"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void bring(file);
        }}
      />
    </>
  );

  return (
    <section
      aria-label={key("title")}
      className="flex flex-col gap-group"
      data-testid="caption-font-picker"
    >
      <h3 className="text-subhead font-semibold">{key("title")}</h3>
      {layout === "wrap" ? (
        <div className="flex flex-wrap items-center gap-2">{items}</div>
      ) : (
        <ScrollArea orientation="horizontal" className="-mx-inset sm:mx-0">
          <div className="flex w-max items-center gap-2 px-inset pt-1 pb-3 sm:px-1">
            {items}
          </div>
        </ScrollArea>
      )}
      {missing ? (
        <div className="flex items-start gap-2">
          <TriangleAlertIcon
            className="mt-1 shrink-0 text-warning"
            aria-hidden
          />
          <Typography variant="footnote" tone="muted">
            {key("missing")}
          </Typography>
        </div>
      ) : null}
    </section>
  );
}
