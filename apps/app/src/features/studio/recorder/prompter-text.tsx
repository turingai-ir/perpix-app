import type { RefObject } from "react";

import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import type { TextSize } from "./prompter";

const SIZES: Record<TextSize, string> = {
  small: "text-title-3",
  medium: "text-title-1",
  large: "text-large-title",
};

interface PrompterTextProps {
  script: string;
  size: TextSize;
  box: RefObject<HTMLElement | null>;
  text: RefObject<HTMLDivElement | null>;
}

/** The script at the top of the screen, next to the lens, so the eyes stay near the camera. */
export function PrompterText({ script, size, box, text }: PrompterTextProps) {
  const { t } = useAppTranslate();
  return (
    <section
      ref={box}
      aria-label={t("features.studio.recorder.script")}
      tabIndex={0}
      data-testid="prompter"
      className="mx-auto no-scrollbar h-2/5 min-h-20 w-full max-w-xl shrink overflow-y-auto overscroll-contain rounded-card bg-night/65 px-inset pt-6 focus-ring short:h-1/2"
    >
      <div
        ref={text}
        className={cn(
          "leading-relaxed font-bold wrap-break-word whitespace-pre-wrap text-night-foreground",
          SIZES[size],
        )}
      >
        {script.split("\n").map((paragraph, index) => (
          // Each paragraph takes its direction from its own words: Persian and English lines both read right.
          <p key={index} dir="auto">
            {paragraph || "\u00a0"}
          </p>
        ))}
      </div>
      {/* Lets the last line come up to where the first one was read. */}
      <div aria-hidden className="h-full" />
    </section>
  );
}
