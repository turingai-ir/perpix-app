import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { SearchIcon, XIcon } from "@animateicons/react/lucide";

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
      <SearchIcon
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <ComboboxPrimitive.Input
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-subhead text-foreground outline-none placeholder:text-muted-foreground pointer-coarse:text-base"
      />
      {value ? (
        <button
          type="button"
          aria-label={clearLabel}
          onClick={onClear}
          className="relative flex size-6 shrink-0 pressable items-center justify-center rounded-control text-muted-foreground focus-ring hover-capable:hover:bg-foreground/10 hover-capable:hover:text-foreground pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch"
        >
          <XIcon className="size-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
