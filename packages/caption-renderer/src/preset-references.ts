import { normalizeTemplate } from "./normalize";
import type { CaptionTemplate } from "./template";

import p01 from "../presets/01.json";
import p02 from "../presets/02.json";
import p03 from "../presets/03.json";
import p04 from "../presets/04.json";
import p05 from "../presets/05.json";
import p06 from "../presets/06.json";
import p07 from "../presets/07.json";
import p08 from "../presets/08.json";
import p09 from "../presets/09.json";
import p10 from "../presets/10.json";
import p11 from "../presets/11.json";
import p12 from "../presets/12.json";
import p13 from "../presets/13.json";
import p14 from "../presets/14.json";
import p15 from "../presets/15.json";
import p16 from "../presets/16.json";
import p17 from "../presets/17.json";
import p18 from "../presets/18.json";
import p19 from "../presets/19.json";
import p20 from "../presets/20.json";
import p21 from "../presets/21.json";
import p22 from "../presets/22.json";

interface PresetFile {
  name: string;
  config: unknown;
}

/** The designed styles as the admin's starting points: their `config` is a complete template. */
export const PRESET_REFERENCES: Record<
  string,
  { title: string; template: CaptionTemplate }
> = Object.fromEntries(
  (
    [
      p01,
      p02,
      p03,
      p04,
      p05,
      p06,
      p07,
      p08,
      p09,
      p10,
      p11,
      p12,
      p13,
      p14,
      p15,
      p16,
      p17,
      p18,
      p19,
      p20,
      p21,
      p22,
    ] as PresetFile[]
  ).map((file, index) => [
    `style_${String(index + 1).padStart(2, "0")}`,
    { title: file.name, template: normalizeTemplate(file.config) },
  ]),
);
