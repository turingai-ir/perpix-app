import type { CanvasSize } from "../objects/base";
import { definitionOf, type DesignObject } from "../objects/registry";

interface SelectedPropertiesProps<T extends DesignObject> {
  designId: string;
  canvas: CanvasSize;
  objects: readonly DesignObject[];
  selected: T;
  moving: boolean;
  onToggleMove: () => void;
  onAdd: (object: DesignObject) => void;
  onSwap: (oldId: string, object: DesignObject) => void;
  onChange: (object: DesignObject, key?: string) => void;
  onEditText?: (id: string) => void;
}

/**
 * The controls of the selected object. It is generic so that the object and the patch its controls give are of
 * the same kind, and merging them needs no cast: `{ ...selected, ...patch }` is a `T`.
 */
export function SelectedProperties<T extends DesignObject>({
  selected,
  onSwap,
  onChange,
  onEditText,
  ...rest
}: SelectedPropertiesProps<T>) {
  const { Properties } = definitionOf(selected);
  if (!Properties) return null;
  return (
    <Properties
      {...rest}
      object={selected}
      onSwap={(next) => onSwap(selected.id, next)}
      onEdit={() => onEditText?.(selected.id)}
      onChange={(patch, key) =>
        onChange({ ...selected, ...patch }, key && `${key}:${selected.id}`)
      }
    />
  );
}
