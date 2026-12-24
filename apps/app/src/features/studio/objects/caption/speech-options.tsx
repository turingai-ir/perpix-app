import { useId, type ReactNode } from "react";

import { Switch } from "@perpix/ui/components/switch";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import type { SpeechOptions as Options } from "./caption-request";
import type { SpeechLanguage } from "./transcribe";

const LANGUAGES: SpeechLanguage[] = ["auto", "fa", "en"];

interface SpeechOptionsProps {
  value: Options;
  onChange: (value: Options) => void;
  disabled?: boolean;
  /** More rows for the list under the language. */
  children?: ReactNode;
}

/** What is asked before a video's words are made: the language spoken, and how its English words are written. */
export function SpeechOptions({
  value,
  onChange,
  disabled,
  children,
}: SpeechOptionsProps) {
  const { t } = useAppTranslate();
  const latinWordsId = useId();
  const languageLabelId = useId();

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Typography
          id={languageLabelId}
          variant="footnote"
          weight="medium"
          tone="muted"
        >
          {t("features.studio.caption.language")}
        </Typography>
        <ToggleGroup
          aria-labelledby={languageLabelId}
          className="w-full"
          value={[value.language]}
          disabled={disabled}
          onValueChange={(pressed) => {
            // A toggle can be pressed off; a language is always chosen, so that is ignored.
            const next = pressed[0];
            if (next) onChange({ ...value, language: next as SpeechLanguage });
          }}
        >
          {LANGUAGES.map((code) => (
            <ToggleGroupItem key={code} value={code} className="flex-1">
              {t(`features.studio.caption.languages.${code}`)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <div className="divide-y divide-border/50 overflow-hidden rounded-card glass-flat">
        <label
          htmlFor={latinWordsId}
          className="flex cursor-pointer items-center justify-between gap-group p-inset"
        >
          <span className="min-w-0 flex-1">
            <Typography
              render={<span />}
              variant="subhead"
              weight="medium"
              className="block"
            >
              {t("features.studio.caption.latinWords")}
            </Typography>
            <Typography
              render={<span />}
              variant="footnote"
              tone="muted"
              className="block"
            >
              {t("features.studio.caption.latinWordsHint")}
            </Typography>
          </span>
          <Switch
            id={latinWordsId}
            checked={value.latinWords}
            disabled={disabled}
            onCheckedChange={(latinWords) => onChange({ ...value, latinWords })}
          />
        </label>
        {children}
      </div>
    </>
  );
}
