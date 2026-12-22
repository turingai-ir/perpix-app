import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import {
  type ConnectionSettings,
  defaultConnectionSettings,
} from "../model/connect-defaults";
import { getToolOption, type ToolSnippetId } from "../model/snippets";
import { createKeyErrorKey } from "./create-key-error";
import { useApiKeys } from "./use-api-keys";
import { useGatewayModels } from "./use-gateway-models";

/** Setting up one tool: its settings, the key made for it, and the model its command names. */
export function useConnectTool(tool: ToolSnippetId) {
  const [searchParams] = useSearchParams();
  const keys = useApiKeys();
  const modelIds = (useGatewayModels().data ?? []).map(
    (model) => model.public_id ?? model.name,
  );
  const [settings, setSettings] = useState<ConnectionSettings>(() =>
    defaultConnectionSettings(getToolOption(tool).label),
  );
  const [pickedModel, setPickedModel] = useState(searchParams.get("model"));
  const [created, setCreated] = useState<{
    uuid: string;
    token: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorKey, setErrorKey] =
    useState<ReturnType<typeof createKeyErrorKey>>(null);

  // The key is shown once only, so a reload before copying it would lose it.
  useEffect(() => {
    if (!created || copied) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [created, copied]);

  const create = async () => {
    setErrorKey(null);
    try {
      setCreated(
        await keys.createKey({
          name: settings.name.trim() || getToolOption(tool).label,
          dailyLimit: settings.dailyCap ?? undefined,
          expiresInDays: settings.expiresInDays,
        }),
      );
    } catch (error) {
      setErrorKey(createKeyErrorKey(error));
    }
  };

  return {
    settings,
    setSettings,
    modelIds,
    model: pickedModel ?? modelIds[0] ?? "claude-haiku-5-5",
    setModel: setPickedModel,
    created,
    create,
    isCreating: keys.isCreating,
    errorKey,
    markCopied: () => setCopied(true),
  };
}
