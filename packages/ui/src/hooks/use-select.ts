import { useCallback, useMemo, useState, type ReactNode } from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { triggerHaptic } from "@perpix/ui/lib/haptic";

export interface SelectOption<TValue extends string = string> {
  value: TValue;
  label: string;
  description?: string;
  disabled?: boolean;
  icon?: ReactNode;
  group?: string;
}

export type SelectFieldValue<
  TValue extends string = string,
  TMultiple extends boolean = false,
> = TMultiple extends true ? TValue[] : TValue | null;

export interface UseSelectOptions<
  TValue extends string = string,
  TMultiple extends boolean = false,
> {
  options: SelectOption<TValue>[];
  multiple?: TMultiple;
  value?: SelectFieldValue<TValue, TMultiple>;
  defaultValue?: SelectFieldValue<TValue, TMultiple>;
  onValueChange?: (value: SelectFieldValue<TValue, TMultiple>) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  searchable?: boolean;
  searchValue?: string;
  onSearchChange?: (query: string) => void;
  disabled?: boolean;
  haptic?: boolean;
}

export function useSelect<
  TValue extends string = string,
  TMultiple extends boolean = false,
>({
  options,
  multiple = false as TMultiple,
  value: controlledValue,
  defaultValue,
  onValueChange,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  searchable = false,
  searchValue: controlledSearch,
  onSearchChange,
  disabled = false,
  haptic = true,
}: UseSelectOptions<TValue, TMultiple>) {
  const [uncontrolledValue, setUncontrolledValue] = useState<
    SelectFieldValue<TValue, TMultiple>
  >(() => {
    if (defaultValue !== undefined) return defaultValue;
    return (multiple ? [] : null) as SelectFieldValue<TValue, TMultiple>;
  });

  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [uncontrolledSearch, setUncontrolledSearch] = useState("");

  const { contains } = ComboboxPrimitive.useFilter();

  const currentValue = (
    controlledValue !== undefined ? controlledValue : uncontrolledValue
  ) as SelectFieldValue<TValue, TMultiple>;

  const isOpen = controlledOpen ?? uncontrolledOpen;
  const searchQuery = controlledSearch ?? uncontrolledSearch;

  const selectedValues = useMemo<TValue[]>(() => {
    if (multiple) {
      return Array.isArray(currentValue) ? currentValue : [];
    }
    return typeof currentValue === "string" && currentValue !== ""
      ? [currentValue as TValue]
      : [];
  }, [currentValue, multiple]);

  const optionByValue = useMemo(() => {
    const map = new Map<TValue, SelectOption<TValue>>();
    for (const option of options) {
      map.set(option.value, option);
    }
    return map;
  }, [options]);

  const selectedOptions = useMemo<SelectOption<TValue>[]>(
    () =>
      selectedValues
        .map((val) => optionByValue.get(val))
        .filter((opt): opt is SelectOption<TValue> => opt !== undefined),
    [optionByValue, selectedValues],
  );

  const filteredOptions = useMemo(() => {
    if (!searchable || !searchQuery.trim() || onSearchChange) {
      return options;
    }
    return options.filter(
      (opt) =>
        contains(opt.label, searchQuery) ||
        (opt.description ? contains(opt.description, searchQuery) : false),
    );
  }, [contains, onSearchChange, options, searchQuery, searchable]);

  const enabledFilteredValues = useMemo(
    () =>
      filteredOptions.filter((opt) => !opt.disabled).map((opt) => opt.value),
    [filteredOptions],
  );

  const allSelected = useMemo(
    () =>
      enabledFilteredValues.length > 0 &&
      enabledFilteredValues.every((val) => selectedValues.includes(val)),
    [enabledFilteredValues, selectedValues],
  );

  const someSelected = useMemo(
    () =>
      !allSelected &&
      enabledFilteredValues.some((val) => selectedValues.includes(val)),
    [allSelected, enabledFilteredValues, selectedValues],
  );

  const setOpen = useCallback(
    (nextOpen: boolean) => {
      if (disabled && nextOpen) return;
      if (controlledOpen === undefined) {
        setUncontrolledOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [controlledOpen, disabled, onOpenChange],
  );

  const setSearchQuery = useCallback(
    (nextQuery: string) => {
      if (controlledSearch === undefined) {
        setUncontrolledSearch(nextQuery);
      }
      onSearchChange?.(nextQuery);
    },
    [controlledSearch, onSearchChange],
  );

  const commitValue = useCallback(
    (nextValue: SelectFieldValue<TValue, TMultiple>) => {
      if (disabled) return;
      if (haptic) triggerHaptic("selection");
      if (controlledValue === undefined) {
        setUncontrolledValue(nextValue);
      }
      onValueChange?.(nextValue);
    },
    [controlledValue, disabled, haptic, onValueChange],
  );

  const handleComboboxChange = useCallback(
    (nextRaw: TValue | TValue[] | null) => {
      if (multiple) {
        const nextArray = Array.isArray(nextRaw) ? nextRaw : [];
        commitValue(nextArray as SelectFieldValue<TValue, TMultiple>);
      } else {
        const nextSingle = (
          typeof nextRaw === "string" ? nextRaw : null
        ) as TValue | null;
        commitValue(nextSingle as SelectFieldValue<TValue, TMultiple>);
      }
    },
    [commitValue, multiple],
  );

  const toggleSelectAll = useCallback(() => {
    if (!multiple || disabled || enabledFilteredValues.length === 0) return;

    if (allSelected) {
      const remaining = selectedValues.filter(
        (val) => !enabledFilteredValues.includes(val),
      );
      commitValue(remaining as SelectFieldValue<TValue, TMultiple>);
    } else {
      const merged = Array.from(
        new Set([...selectedValues, ...enabledFilteredValues]),
      );
      commitValue(merged as SelectFieldValue<TValue, TMultiple>);
    }
  }, [
    allSelected,
    commitValue,
    disabled,
    enabledFilteredValues,
    multiple,
    selectedValues,
  ]);

  const clearAll = useCallback(() => {
    if (disabled) return;
    const empty = (multiple ? [] : null) as SelectFieldValue<TValue, TMultiple>;
    commitValue(empty);
  }, [commitValue, disabled, multiple]);

  const removeValue = useCallback(
    (target: TValue) => {
      if (disabled) return;
      if (!multiple) {
        commitValue(null as SelectFieldValue<TValue, TMultiple>);
        return;
      }
      const next = selectedValues.filter((val) => val !== target);
      commitValue(next as SelectFieldValue<TValue, TMultiple>);
    },
    [commitValue, disabled, multiple, selectedValues],
  );

  return {
    currentValue,
    selectedValues,
    selectedOptions,
    filteredOptions,
    isOpen,
    setOpen,
    searchQuery,
    setSearchQuery,
    allSelected,
    someSelected,
    hasEnabledFilteredOptions: enabledFilteredValues.length > 0,
    handleComboboxChange,
    toggleSelectAll,
    clearAll,
    removeValue,
  };
}
