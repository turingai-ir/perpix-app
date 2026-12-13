import { useAppTranslate } from "@/shared/hooks";
import { CaptionFontPicker } from "../caption-font-picker";
import type { CaptionObject } from "../caption-model";
import {
  MAX_WORDS_PER_PAGE,
  withFont,
  withWordsPerPage,
} from "../caption-style";
import { ChoiceRow } from "./choice-row";

const WORDS_PER_PAGE = Array.from({ length: 6 }, (_, i) => ({
  value: i + 1,
  label: String(i + 1),
}));

interface TypographyTabProps {
  object: CaptionObject;
  onChange: (patch: Partial<CaptionObject>) => void;
}

/** The font and how many words show together. */
export function TypographyTab({ object, onChange }: TypographyTabProps) {
  const { t } = useAppTranslate();
  const { template } = object;
  return (
    <div className="flex flex-col gap-block">
      <CaptionFontPicker
        family={template.base.font.family}
        onSelect={(family) =>
          onChange({ template: withFont(template, family) })
        }
      />
      <div className="rounded-card glass-flat">
        <ChoiceRow
          label={t("features.studio.caption.wordsPerPage")}
          choices={WORDS_PER_PAGE}
          value={Math.min(MAX_WORDS_PER_PAGE, template.layout.wordsPerPage)}
          onChoose={(count) =>
            onChange({ template: withWordsPerPage(template, count) })
          }
        />
      </div>
    </div>
  );
}
