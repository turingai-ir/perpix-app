const RAW_GATEWAY_URL = (
  import.meta.env.VITE_LLM_GATEWAY_URL as string | undefined
)?.trim();

/** For tools that speak Anthropic's format. A release build fails without the address; only dev sees the placeholder. */
export const GATEWAY_BASE_URL = RAW_GATEWAY_URL
  ? RAW_GATEWAY_URL.replace(/\/+$/, "")
  : "https://<gateway-host>";

export const OPENAI_BASE_URL = `${GATEWAY_BASE_URL}/v1`;
