/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PERPIX_API_URL: string;
  readonly VITE_PERPIX_APP_URL: string;
  readonly VITE_OBJECT_STORAGE_PUBLIC_ENDPOINT: string;
  readonly VITE_APP_FONT_BASE_URL?: string;
  readonly VITE_APP_TELEGRAM_SUPPORT?: string;
  readonly VITE_APP_SUPPORT_EMAIL?: string;
  readonly VITE_APP_SENTRY_DSN?: string;
  readonly VITE_APP_CLARITY_PROJECT_ID?: string;
  readonly VITE_APP_CLARITY_IN_DEV?: string;
  readonly VITE_APP_PERPIX_TAX_PERCENT?: string;
  readonly VITE_LLM_GATEWAY_URL?: string;
  readonly VITE_PERPIX_MAIN_URL?: string;
  /** `bazaar` or `myket` for a build that goes to that store; empty everywhere else. */
  readonly VITE_APP_STORE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Navigator {
  readonly standalone?: boolean;
}

declare const __APP_RELEASE__: string;
declare const __APP_BUILD_ID__: string;
