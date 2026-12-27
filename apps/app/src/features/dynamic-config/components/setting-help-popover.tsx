import { useEffect, useRef, useState } from "react";
import {
  CircleQuestionMarkIcon,
  LightbulbIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Popover, PopoverContent } from "@perpix/ui/components/popover";
import { useAppTranslate } from "@/shared/hooks";

export function SettingHelpPopover({
  label,
  hint,
}: {
  label: string;
  hint: string;
}) {
  const { t } = useAppTranslate();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const open = hovered || focused || pinned;

  useEffect(() => {
    if (!open) return;
    // Escape closes only this guide, not the dialog that contains it.
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setHovered(false);
      setFocused(false);
      setPinned(false);
    };
    window.addEventListener("keydown", closeOnEscape, true);
    return () => window.removeEventListener("keydown", closeOnEscape, true);
  }, [open]);

  const [description, example] = hint.split(/\s*مثال:\s*/u, 2);

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setHovered(false);
          setFocused(false);
          setPinned(false);
        }
      }}
    >
      <Button
        ref={anchorRef}
        type="button"
        variant="plain"
        size="sm"
        aria-label={t("pages.generation.image.studio.settings.help", {
          field: label,
        })}
        aria-expanded={open}
        onClick={() => setPinned((value) => !value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <CircleQuestionMarkIcon aria-hidden="true" className="size-4" />
        {t("pages.generation.image.studio.settings.guide")}
      </Button>
      <PopoverContent
        anchor={anchorRef}
        side="top"
        align="end"
        sideOffset={8}
        className="w-80 max-w-[calc(100vw-2rem)] gap-group"
        initialFocus={false}
      >
        <div className="flex items-center gap-2 text-subhead font-semibold">
          <LightbulbIcon aria-hidden="true" className="size-4 text-primary" />
          {label}
        </div>
        <div>
          <p className="mb-1 text-caption font-medium text-foreground">
            {t("pages.generation.image.studio.settings.effect")}
          </p>
          <p className="text-footnote text-muted-foreground">{description}</p>
        </div>
        {example && (
          <div className="rounded-control bg-muted p-inset-sm">
            <p className="mb-1 text-caption font-semibold text-primary">
              {t("pages.generation.image.studio.settings.example")}
            </p>
            <p className="text-footnote text-foreground">{example}</p>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
