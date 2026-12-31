import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import {
  type ConnectionSettings,
  defaultConnectionSettings,
} from "../model/connect-defaults";
import { cheapestModelId, FALLBACK_MODEL } from "../model/models";
import { type ToolId, TOOLS } from "../model/tools";
import { createKeyErrorKey } from "./create-key-error";
import { useApiKeys } from "./use-api-keys";
import { useGatewayModels } from "./use-gateway-models";

/** Setting up one tool: its settings, the key made for it, and the model its command names. */
export function useConnectTool(tool: ToolId) {
  const [searchParams] = useSearchParams();
  const keys = useApiKeys();
  const models = useGatewayModels().data ?? [];
  const [settings, setSettings] = useState<ConnectionSettings>(() =>
    defaultConnectionSettings(TOOLS[tool].label),
  );
  const [pickedModel, setPickedModel] = useState(searchParams.get("model"));
  const [pickedFastModel, setPickedFastModel] = useState<string | null>(null);
  const [created, setCreated] = useState<{
    uuid: string;
    token: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorKey, setErrorKey] =
    useState<ReturnType<typeof createKeyErrorKey>>(null);

  const model = pickedModel ?? models[0]?.public_id ?? FALLBACK_MODEL;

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
          name: settings.name.trim() || TOOLS[tool].label,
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
    modelIds: models.map((model) => model.public_id),
    model,
    setModel: setPickedModel,
    fastModel: pickedFastModel ?? cheapestModelId(models) ?? model,
    setFastModel: setPickedFastModel,
    created,
    create,
    isCreating: keys.isCreating,
    errorKey,
    markCopied: () => setCopied(true),
  };
}
