import { useRef, useState } from "react";
import { ChevronDownIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { useDictionaryActions } from "./use-dictionary";

/**
 * Adds one term in the plainest words: what the AI writes wrongly, and how it should be written. The wrong form
 * is optional (a name written right every time only needs its spelling), the right one is not.
 */
export function TermForm() {
  const { t } = useAppTranslate();
  const { save } = useDictionaryActions();
  const [heard, setHeard] = useState("");
  const [preferred, setPreferred] = useState("");
  const [missing, setMissing] = useState(false);
  const heardRef = useRef<HTMLInputElement>(null);
  const preferredRef = useRef<HTMLInputElement>(null);

  const add = async () => {
    if (preferred.trim() === "") {
      // Said next to the field it belongs to, and the cursor goes there, instead of a button that stays dead.
      setMissing(true);
      preferredRef.current?.focus();
      return;
    }
    try {
      await save.mutateAsync({
        preferred: preferred.trim(),
        variants: heard.trim() ? [heard.trim()] : [],
      });
      setHeard("");
      setPreferred("");
      setMissing(false);
      heardRef.current?.focus();
    } catch {
      toast.error(t("features.studio.caption.dictionary.saveFailed"));
    }
  };

  return (
    <form
      className="flex flex-col gap-block rounded-card border border-border/50 p-inset"
      onSubmit={(event) => {
        event.preventDefault();
        void add();
      }}
    >
      <div className="flex flex-col gap-0.5">
        <Typography variant="headline">
          {t("features.studio.caption.dictionary.formTitle")}
        </Typography>
        <Typography variant="footnote" tone="muted">
          {t("features.studio.caption.dictionary.example")}
        </Typography>
      </div>
      <div className="flex flex-col gap-group">
        <Input
          ref={heardRef}
          label={t("features.studio.caption.dictionary.heardLabel")}
          placeholder={t("features.studio.caption.dictionary.heardExample")}
          value={heard}
          onChange={(event) => setHeard(event.target.value)}
        />
        <ChevronDownIcon
          className="size-4 self-center text-muted-foreground"
          aria-hidden
        />
        <Input
          ref={preferredRef}
          label={t("features.studio.caption.dictionary.preferredLabel")}
          placeholder={t("features.studio.caption.dictionary.preferredExample")}
          value={preferred}
          error={missing}
          errorText={
            missing
              ? t("features.studio.caption.dictionary.preferredRequired")
              : undefined
          }
          onChange={(event) => {
            setPreferred(event.target.value);
            setMissing(false);
          }}
        />
      </div>
      <Button type="submit" variant="brand" loading={save.isPending}>
        {t("features.studio.caption.dictionary.add")}
      </Button>
    </form>
  );
}
