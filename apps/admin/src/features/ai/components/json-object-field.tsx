import { useState } from "react";
import { ChevronDownIcon, CodeIcon } from "@animateicons/react/lucide";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { parseJsonObject } from "../model/json-object";

interface JsonObjectFieldProps {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  collapsible?: boolean;
  defaultOpen?: boolean;
}

/** Textarea for a JSON object with live validation, prettify, and optional collapse. */
export function JsonObjectField({
  id,
  label,
  hint,
  value,
  onChange,
  rows = 8,
  collapsible = false,
  defaultOpen = true,
}: JsonObjectFieldProps) {
  const [open, setOpen] = useState(defaultOpen);
  const parsed = parseJsonObject(value);
  const isExpanded = !collapsible || open || !parsed.ok;

  const handleFormat = () => {
    if (!parsed.ok) return;
    onChange(JSON.stringify(parsed.value, null, 2));
  };

  return (
    <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
      <div className="flex items-center justify-between gap-2">
        {collapsible ? (
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={isExpanded}
            {...iconAnimationProps()}
            className="flex items-center gap-1.5 text-xs font-semibold text-foreground hover:text-primary"
          >
            <CodeIcon className="size-3.5 text-muted-foreground" />
            <span>{label}</span>
            {!parsed.ok && (
              <span className="text-caption text-destructive">(خطای ساختار)</span>
            )}
            <ChevronDownIcon
              className={cn(
                "size-3.5 text-muted-foreground transition-transform",
                !isExpanded && "rotate-90",
              )}
            />
          </button>
        ) : (
          <label
            htmlFor={id}
            className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
          >
            <CodeIcon className="size-3.5 text-muted-foreground" />
            <span>{label}</span>
          </label>
        )}

        {isExpanded && parsed.ok && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleFormat}
            className="h-6 px-2 text-caption"
          >
            مرتب‌سازی JSON
          </Button>
        )}
      </div>

      {isExpanded && (
        <div className="mt-2">
          <textarea
            id={id}
            dir="ltr"
            spellCheck={false}
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={!parsed.ok}
            className={cn(
              "w-full rounded-lg border border-input bg-card px-3 py-2 font-mono text-xs text-foreground shadow-xs focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
              !parsed.ok && "border-destructive",
            )}
          />
          {!parsed.ok ? (
            <span className="mt-1 block text-caption text-destructive" dir="ltr">
              {parsed.error}
            </span>
          ) : (
            hint && (
              <span className="mt-1 block text-caption text-muted-foreground">
                {hint}
              </span>
            )
          )}
        </div>
      )}
    </div>
  );
}
