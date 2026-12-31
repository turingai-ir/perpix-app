import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { cn } from "@/lib/utils";

interface CopyableUuidProps {
  value: string;
  /** Show the whole UUID; by default it is shortened to `xxxxxxxx…xxxx`. */
  full?: boolean;
  className?: string;
}

/** A UUID in monospace with a button that copies it; the full value is always in the tooltip. */
export function CopyableUuid({
  value,
  full = false,
  className,
}: CopyableUuidProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = () => {
    void navigator.clipboard.writeText(value).then(() => setCopied(true));
  };

  return (
    <span
      dir="ltr"
      className={cn(
        "inline-flex max-w-full min-w-0 items-center gap-1 font-mono text-caption text-muted-foreground",
        className,
      )}
    >
      <span
        title={value}
        className={cn("min-w-0 select-all", full && "break-all")}
      >
        {full ? value : `${value.slice(0, 8)}…${value.slice(-4)}`}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        onClick={copy}
        aria-label="کپی شناسه"
        title="کپی شناسه"
      >
        {copied ? <CheckIcon className="text-success" /> : <CopyIcon />}
      </Button>
    </span>
  );
}
