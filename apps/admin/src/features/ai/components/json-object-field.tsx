import { Textarea } from "@perpix/ui/components/textarea";
import { useState } from "react";
import { ChevronDownIcon, CodeIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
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
    <div className="rounded-control border border-border/70 bg-muted/20 p-3">
      <div className="flex items-center justify-between gap-2">
        {collapsible ? (
          <Button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={isExpanded}
            variant="ghost"
            size="sm"
          >
            <CodeIcon className="size-4 text-muted-foreground" />
            <span>{label}</span>
            {!parsed.ok && (
              <span className="text-caption text-destructive">
                (خطای ساختار)
              </span>
            )}
            <ChevronDownIcon
              className={cn(
                "size-4 text-muted-foreground transition-transform",
                !isExpanded && "rotate-90",
              )}
            />
          </Button>
        ) : (
          <label
            htmlFor={id}
            className="flex items-center gap-2 text-footnote font-semibold text-foreground"
          >
            <CodeIcon className="size-4 text-muted-foreground" />
            <span>{label}</span>
          </label>
        )}

        {isExpanded && parsed.ok && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleFormat}
            className="text-caption"
          >
            مرتب‌سازی JSON
          </Button>
        )}
      </div>

      {isExpanded && (
        <div className="mt-2">
          <Textarea
            id={id}
            dir="ltr"
            spellCheck={false}
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={!parsed.ok}
            className="font-mono text-footnote"
          />
          {!parsed.ok ? (
            <span
              className="mt-1 block text-caption text-destructive"
              dir="ltr"
            >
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
