import { useGatewayModels } from "./use-gateway-models";

/** The name people know a model by; the internal name until the list has arrived or for a model no longer sold. */
export function useModelLabel(): (name: string) => string {
  const models = useGatewayModels().data ?? [];
  const labels = new Map(
    models.map((model) => [model.name, model.display_name ?? model.public_id]),
  );
  return (name) => labels.get(name) ?? name;
}
