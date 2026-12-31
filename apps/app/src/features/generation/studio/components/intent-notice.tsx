import {
  Alert,
  AlertAction,
  AlertDescription,
} from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import type { useGenerationPromptBox } from "../../hooks/use-generation-prompt-box";
import type { GenerationComposerIntent } from "../../model/conversation";
import { useCompatibleModel } from "../hooks/use-compatible-model";

/** The current model cannot take what the user asked for: says so, and offers one that can. */
export function IntentNotice({
  intent,
  studio,
  onDismiss,
}: {
  intent: GenerationComposerIntent;
  studio: ReturnType<typeof useGenerationPromptBox>;
  onDismiss: () => void;
}) {
  const { t } = useAppTranslate();
  const { model, composerIntentFull } = studio;
  const { compatible, isSearching } = useCompatibleModel(
    model,
    composerIntentFull ? undefined : intent,
  );
  let reason = "noModel";
  if (compatible || isSearching) reason = "needsModel";
  if (composerIntentFull) reason = "full";

  return (
    <Alert>
      <AlertDescription>
        {t(`pages.generation.studio.intent.${reason}`)}
      </AlertDescription>
      <AlertAction>
        {compatible ? (
          <Button
            type="button"
            size="sm"
            variant="tinted"
            onClick={() => model.setCurrentModel(compatible.uuid)}
          >
            {t("pages.generation.studio.intent.continueWith", {
              model: compatible.display_name || compatible.name,
            })}
          </Button>
        ) : null}
        <Button type="button" size="sm" variant="plain" onClick={onDismiss}>
          {t("common.cancel")}
        </Button>
      </AlertAction>
    </Alert>
  );
}
