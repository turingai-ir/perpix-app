import * as React from "react";
import { SearchIcon } from "@animateicons/react/lucide";
import { Input } from "@perpix/ui/components/input";

export interface SearchInputProps extends Omit<
  React.ComponentProps<typeof Input>,
  "value" | "onChange" | "onClear"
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

  return (
    <Input
      type="search"
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      placeholder={placeholder}
      startIcon={<SearchIcon aria-hidden="true" className="size-4" />}
      clearable
      clearLabel="پاک کردن جستجو"
      onClear={() => {
        setLocalValue("");
        onChange("");
        onClear?.();
      }}
      className={className}
      {...props}
    />
  );
}
