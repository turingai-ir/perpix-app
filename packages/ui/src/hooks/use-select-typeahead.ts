import { useRef, type KeyboardEvent } from "react";
import type { SelectOption } from "@perpix/ui/hooks/use-select";

const RESET_MS = 600;

interface UseSelectTypeaheadOptions<TValue extends string> {
  options: SelectOption<TValue>[];
  enabled: boolean;
  multiple: boolean;
  isOpen: boolean;
  selectedValue: TValue | undefined;
  onSelect: (value: TValue) => void;
}

function isPrintable(event: KeyboardEvent) {
  return (
    event.key.length === 1 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    event.key !== " "
  );
}

/**
 * Native-select style type-ahead for non-searchable fields.
 * Closed single field: typing selects the matching option.
 * Open list: typing moves the highlight (by replaying arrow keys that Base UI already handles).
 */
export function useSelectTypeahead<TValue extends string>({
  options,
  enabled,
  multiple,
  isOpen,
  selectedValue,
  onSelect,
}: UseSelectTypeaheadOptions<TValue>) {
  const bufferRef = useRef("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  return (event: KeyboardEvent<HTMLElement>) => {
    if (!enabled || !isPrintable(event)) return;

    clearTimeout(timerRef.current);
    bufferRef.current += event.key.toLowerCase();
    timerRef.current = setTimeout(() => {
      bufferRef.current = "";
    }, RESET_MS);

    const buffer = bufferRef.current;
    const cycling = [...buffer].every((char) => char === buffer[0]);
    const query = cycling ? buffer[0] : buffer;
    const enabledOptions = options.filter((option) => !option.disabled);
    const matches = enabledOptions.filter((option) =>
      option.label.toLowerCase().startsWith(query),
    );
    if (matches.length === 0) return;

    const target = event.target as HTMLElement;
    const popup = target.closest<HTMLElement>(
      '[data-slot="select-field-dropdown"]',
    );

    if (!isOpen || !popup) {
      if (multiple) return;
      event.preventDefault();
      const start = enabledOptions.findIndex(
        (option) => option.value === selectedValue,
      );
      const next = cycling
        ? (matches.find((option) => enabledOptions.indexOf(option) > start) ??
          matches[0])
        : matches[0];
      if (next && next.value !== selectedValue) onSelect(next.value);
      return;
    }

    if (!(target instanceof HTMLInputElement)) return;
    event.preventDefault();
    const items = [
      ...popup.querySelectorAll<HTMLElement>(
        '[data-slot="select-field-option"]:not([data-disabled])',
      ),
    ];
    const current = items.findIndex((item) =>
      item.hasAttribute("data-highlighted"),
    );
    const matchValues = new Set<string>(matches.map((option) => option.value));
    const candidates = items
      .map((item, index) => ({ index, value: item.dataset.value ?? "" }))
      .filter((item) => matchValues.has(item.value));
    const next = cycling
      ? (candidates.find((item) => item.index > current) ?? candidates[0])
      : candidates[0];
    if (!next || next.index === current) return;

    const targetValue = next.value;
    const highlighted = () =>
      popup.querySelector<HTMLElement>(
        '[data-slot="select-field-option"][data-highlighted]',
      )?.dataset.value;
    // Base UI keeps the highlight in React state, so step once per frame and re-read the DOM.
    let remaining = items.length + 1;
    const step = () => {
      if (
        !popup.isConnected ||
        highlighted() === targetValue ||
        remaining <= 0
      ) {
        return;
      }
      remaining -= 1;
      target.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "ArrowDown",
          bubbles: true,
          cancelable: true,
        }),
      );
      requestAnimationFrame(step);
    };
    step();
  };
}
