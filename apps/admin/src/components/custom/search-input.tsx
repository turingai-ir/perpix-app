import * as React from "react";
import { SearchIcon, XIcon } from "@animateicons/react/lucide";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface SearchInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange"
> {
  value: string;
  onChange: (value: string) => void;
  debounceMs?: number;
  onClear?: () => void;
}

export function SearchInput({
  value,
  onChange,
  debounceMs = 350,
  onClear,
  placeholder,
  className,
  ...props
}: SearchInputProps) {
  const [localValue, setLocalValue] = React.useState(value);
  const [prevValue, setPrevValue] = React.useState(value);

  // Sync with outer value if it changes from outside
  if (prevValue !== value) {
    setPrevValue(value);
    setLocalValue(value);
  }

  // Debounced notification to parent
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (localValue !== value) {
        onChange(localValue);
      }
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [localValue, onChange, value, debounceMs]);

  const handleClear = () => {
    setLocalValue("");
    onChange("");
    onClear?.();
  };

  return (
    <div className={cn("relative flex items-center", className)}>
      <SearchIcon
        aria-hidden="true"
        className="pointer-events-none absolute start-3 size-4 text-muted-foreground"
      />
      <Input
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder={placeholder}
        className="ps-9 pe-10"
        {...props}
      />
      {localValue && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="پاک کردن جستجو"
          {...iconAnimationProps()}
          className="absolute end-1.5 flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none pointer-coarse:size-9"
        >
          <XIcon className="size-3.5" />
        </button>
      )}
    </div>
  );
}
