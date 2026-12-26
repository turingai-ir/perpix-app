const RAW_GATEWAY_URL = (
  import.meta.env.VITE_LLM_GATEWAY_URL as string | undefined
)?.trim();

/** Strips trailing slashes and any trailing `/v1` so callers never build `/v1/v1`. */
export function normalizeGatewayBaseUrl(raw?: string): string {
  const trimmed = raw?.trim();
  if (!trimmed) return "https://<gateway-host>";
  return trimmed.replace(/\/+$/, "").replace(/\/v1$/i, "");
}

/** For tools that speak Anthropic's format. A release build fails without the address; only dev sees the placeholder. */
export const GATEWAY_BASE_URL = normalizeGatewayBaseUrl(RAW_GATEWAY_URL);

export const OPENAI_BASE_URL = `${GATEWAY_BASE_URL}/v1`;
