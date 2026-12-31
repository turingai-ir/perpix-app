import { CaptionFontPicker } from "../../objects/caption/caption-font-picker";
import { BrandColorsEditor } from "./brand-colors-editor";
import { BrandLogoEditor } from "./brand-logo-editor";
import type { ReadyForm } from "./use-ready-form";

/** The font PerPix ships: picking it is picking none of the user's own. */
const BUILT_IN = "Dastkhat";

/** The shop's logo, colours and font — always directly visible, never buried behind a toggle. */
export function LookFields({ form }: { form: ReadyForm }) {
  const { draft } = form;

  return (
    <div className="flex flex-col gap-block">
      <BrandLogoEditor form={form} />
      <BrandColorsEditor form={form} />
      <div className="rounded-card glass-flat p-inset">
        <CaptionFontPicker
          layout="wrap"
          family={draft.fontFamily ?? BUILT_IN}
          onSelect={(family) =>
            form.patch({
              fontFamily: family === BUILT_IN ? undefined : family,
            })
          }
        />
      </div>
    </div>
  );
}
