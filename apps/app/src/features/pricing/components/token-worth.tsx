import { Fragment } from "react";

import { useAppTranslate } from "@/shared/hooks";
import type { SchemaAiRegistryModelSummary } from "@/shared/api";
import { useReactQueryApi } from "@/shared/hooks/app";
import { getTokenWorth } from "../model/token-worth";

/** Says what an amount of tokens really makes, from the models' live prices. Nothing without them. */
export function TokenWorth({
  usdmicro,
  allowedModelNames,
}: {
  usdmicro: number;
  /** The models the reader can use; leave out when all are open. */
  allowedModelNames?: readonly string[];
}) {
  const { t } = useAppTranslate();
  const { useQuery } = useReactQueryApi();
  const { data } = useQuery("get", "/api/v1/ai-registry/models");
  // This line sits in the payment dialog: an odd answer may hide it, never break the dialog.
  const models: SchemaAiRegistryModelSummary[] = Array.isArray(data)
    ? data
    : [];
  const worth = getTokenWorth(usdmicro, models, allowedModelNames);
  if (!worth.length) return null;
  return (
    <p data-token-worth className="text-caption text-muted-foreground">
      {worth.map(({ output, count, modelName }, index) => (
        <Fragment key={output}>
          {index > 0 ? ` ${t("features.pricing.worthOr")} ` : null}
          {t(
            output === "IMAGE"
              ? "features.pricing.worthImages"
              : "features.pricing.worthVideos",
            { count: count.toLocaleString("fa-IR") },
          )}{" "}
          <bdi dir="ltr">{modelName}</bdi>
        </Fragment>
      ))}
    </p>
  );
}
