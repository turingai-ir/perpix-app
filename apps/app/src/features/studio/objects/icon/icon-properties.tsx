import { ColorSwatches } from "../../components/color-swatches";
import type { PropertiesProps } from "../base";
import type { IconObject } from "./icon-model";

/** An icon's own control: its colour. */
export function IconProperties({
  object,
  onChange,
}: PropertiesProps<IconObject>) {
  return (
    <ColorSwatches
      value={object.color}
      onChange={(color, key) => onChange({ color }, key)}
    />
  );
}
