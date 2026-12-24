import { useState } from "react";
import { BookmarkPlusIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { toast } from "@perpix/ui/components/toast";
import type { SchemaCaptionTemplateInput } from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import type { CaptionObject } from "../caption-model";
import { usePresetActions } from "../presets/use-presets";

interface SaveStyleFormProps {
  object: CaptionObject;
  onSaved: (preset: string) => void;
}

/** Keeps the caption's own style under a name, to be picked again among the templates. */
export function SaveStyleForm({ object, onSaved }: SaveStyleFormProps) {
  const { t } = useAppTranslate();
  const { save } = usePresetActions();
  const [name, setName] = useState("");
  const label = t("features.studio.caption.savePresetPlaceholder");

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    try {
      const saved = await save.mutateAsync({
        name: trimmed,
        config: object.template as unknown as SchemaCaptionTemplateInput,
      });
      setName("");
      if (saved) onSaved(saved.uuid);
      toast.success(t("features.studio.caption.presetSaved"));
    } catch {
      toast.error(t("features.studio.caption.presetSaveFailed"));
    }
  };

  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <Input
        size="sm"
        variant="glass"
        maxLength={64}
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder={label}
        aria-label={label}
      />
      <Button
        type="submit"
        size="sm"
        variant="outline"
        disabled={!name.trim()}
        loading={save.isPending}
        className="shrink-0 gap-1.5"
      >
        <BookmarkPlusIcon className="size-3.5" aria-hidden />
        {t("features.studio.caption.savePresetAction")}
      </Button>
    </form>
  );
}
