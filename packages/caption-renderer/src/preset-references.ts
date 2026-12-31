import { normalizeTemplate } from "./normalize";
import { isPresetTag, type PresetTag } from "./preset-tags";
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
import p23 from "../presets/23.json";
import p24 from "../presets/24.json";
import p25 from "../presets/25.json";
import p26 from "../presets/26.json";
import p27 from "../presets/27.json";
import p28 from "../presets/28.json";
import p29 from "../presets/29.json";
import p30 from "../presets/30.json";
import p31 from "../presets/31.json";
import p32 from "../presets/32.json";
import p33 from "../presets/33.json";
import p34 from "../presets/34.json";
import p35 from "../presets/35.json";
import p36 from "../presets/36.json";
import p37 from "../presets/37.json";
import p38 from "../presets/38.json";
import p39 from "../presets/39.json";
import p40 from "../presets/40.json";
import p41 from "../presets/41.json";
import p42 from "../presets/42.json";
import p43 from "../presets/43.json";
import p44 from "../presets/44.json";
import p45 from "../presets/45.json";
import p46 from "../presets/46.json";

interface PresetFile {
  name: string;
  /** The categories the style is filed under (see `PRESET_TAGS`). */
  tags: string[];
  config: unknown;
}

/** The designed styles as the admin's starting points: their `config` is a complete template. */
export const PRESET_REFERENCES: Record<
  string,
  { title: string; tags: PresetTag[]; template: CaptionTemplate }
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
      p23,
      p24,
      p25,
      p26,
      p27,
      p28,
      p29,
      p30,
      p31,
      p32,
      p33,
      p34,
      p35,
      p36,
      p37,
      p38,
      p39,
      p40,
      p41,
      p42,
      p43,
      p44,
      p45,
      p46,
    ] as PresetFile[]
  ).map((file, index) => [
    `style_${String(index + 1).padStart(2, "0")}`,
    {
      title: file.name,
      tags: file.tags.filter(isPresetTag),
      template: normalizeTemplate(file.config),
    },
  ]),
);
