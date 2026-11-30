import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";

interface SelectFieldSearchProps {
  value: string;
  onClear: () => void;
  placeholder?: string;
  clearLabel?: string;
}

export function SelectFieldSearch({
  value,
  onClear,
  placeholder,
  clearLabel,
}: SelectFieldSearchProps) {
  return (
    <div
      data-slot="select-field-search"
      className="flex items-center gap-2 border-b border-foreground/10 px-3 py-2"
    >
      <MagnifyingGlassIcon
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <ComboboxPrimitive.Input
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-subhead text-foreground placeholder:text-muted-foreground outline-none pointer-coarse:text-base"
      />
      {value ? (
        <button
          type="button"
          aria-label={clearLabel}
          onClick={onClear}
          className="pressable focus-ring relative flex size-6 shrink-0 items-center justify-center rounded-control text-muted-foreground hover:bg-foreground/10 hover:text-foreground pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-11 pointer-coarse:before:min-w-11"
        >
          <XIcon className="size-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
