export interface paths {
  readonly "/api/admin/v1/payments": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List Payments */
    readonly get: operations["admin_payment_list_payments"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/payment/reports/daily": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Payments Daily */
    readonly get: operations["admin_payment_report_payments_daily"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/payment/reports/statuses": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Payments Statuses */
    readonly get: operations["admin_payment_report_payments_statuses"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/payments/{resource_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly resource_uuid: string;
      };
      readonly cookie?: never;
    };
    /** Get Payments */
    readonly get: operations["admin_payment_get_payments"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/wallets": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List Wallets */
    readonly get: operations["admin_wallet_list_wallets"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/wallet-transactions": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List Transactions */
    readonly get: operations["admin_wallet_list_transactions"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/wallet/reports/daily": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Transactions Daily */
    readonly get: operations["admin_wallet_report_transactions_daily"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/wallet/reports/sources": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Transactions Sources */
    readonly get: operations["admin_wallet_report_transactions_sources"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/wallets/{resource_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly resource_uuid: string;
      };
      readonly cookie?: never;
    };
    /** Get Wallets */
    readonly get: operations["admin_wallet_get_wallets"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/wallet/reports/balances": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Wallets Balances */
    readonly get: operations["admin_wallet_report_wallets_balances"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/wallet/reports/directions": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Transactions Directions */
    readonly get: operations["admin_wallet_report_transactions_directions"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/file-manager/files": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List Files */
    readonly get: operations["admin_file_manager_list_files"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/file-manager/reports/content-types": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Files Content Types */
    readonly get: operations["admin_file_manager_report_files_content_types"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/file-manager/reports/daily": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Files Daily */
    readonly get: operations["admin_file_manager_report_files_daily"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/subscriptions": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List Subscriptions */
    readonly get: operations["admin_subscription_list_subscriptions"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/subscription/reports/plans": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Subscriptions Plans */
    readonly get: operations["admin_subscription_report_subscriptions_plans"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/subscription/reports/expirations": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Subscriptions Expirations */
    readonly get: operations["admin_subscription_report_subscriptions_expirations"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/subscription/plans": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List Plans */
    readonly get: operations["admin_subscription_list_plans"];
    readonly put?: never;
    /** Create Subscription Plan */
    readonly post: operations["admin_subscription_create_subscription_plan"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/subscriptions/{resource_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly resource_uuid: string;
      };
      readonly cookie?: never;
    };
    /** Get Subscriptions */
    readonly get: operations["admin_subscription_get_subscriptions"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/subscription/plans/{plan_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly plan_uuid: string;
      };
      readonly cookie?: never;
    };
    /** Get Plans */
    readonly get: operations["admin_subscription_get_plans"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    /** Update Subscription Plan */
    readonly patch: operations["admin_subscription_update_subscription_plan"];
    readonly trace?: never;
  };
  readonly "/api/admin/v1/subscription/operations": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List Operations */
    readonly get: operations["admin_subscription_operations"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-task/tasks": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List Tasks */
    readonly get: operations["admin_ai_task_list_tasks"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-task/reports/daily": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Tasks Daily */
    readonly get: operations["admin_ai_task_report_tasks_daily"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-task/reports/types": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Tasks Types */
    readonly get: operations["admin_ai_task_report_tasks_types"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-task/tasks/{task_uuid}/messages": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly task_uuid: string;
      };
      readonly cookie?: never;
    };
    /** List Messages */
    readonly get: operations["admin_ai_task_messages"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-task/tasks/{resource_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly resource_uuid: string;
      };
      readonly cookie?: never;
    };
    /** Get Tasks */
    readonly get: operations["admin_ai_task_get_tasks"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-gateway/generations": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List Generations */
    readonly get: operations["admin_ai_gateway_list_generations"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-gateway/generations/{generation_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly generation_uuid: string;
      };
      readonly cookie?: never;
    };
    /** Get Generation */
    readonly get: operations["admin_ai_gateway_get_generation"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-gateway/reports/daily": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Read Report */
    readonly get: operations["admin_ai_gateway_report_requests_daily"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-gateway/reports/models": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Read Report */
    readonly get: operations["admin_ai_gateway_report_requests_models"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-gateway/reports/providers": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Read Report */
    readonly get: operations["admin_ai_gateway_report_requests_providers"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-gateway/reports/statuses": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Read Report */
    readonly get: operations["admin_ai_gateway_report_requests_statuses"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-registry/models": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List Models */
    readonly get: operations["admin_ai_registry_list_models"];
    readonly put?: never;
    /** Create Model */
    readonly post: operations["admin_ai_registry_create_model"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-registry/reports/statuses": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Models Statuses */
    readonly get: operations["admin_ai_registry_report_models_statuses"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-registry/providers": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List Providers */
    readonly get: operations["admin_ai_registry_list_providers"];
    readonly put?: never;
    /** Create Provider */
    readonly post: operations["admin_ai_registry_create_provider"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/users": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List Users */
    readonly get: operations["admin_user_list_users"];
    readonly put?: never;
    readonly post?: never;
    /** Hard Delete User */
    readonly delete: operations["admin_users_hard_delete_user"];
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/users/reports/daily": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Users Daily */
    readonly get: operations["admin_user_report_users_daily"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/users/reports/statuses": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Users Statuses */
    readonly get: operations["admin_user_report_users_statuses"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/users/{resource_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly resource_uuid: string;
      };
      readonly cookie?: never;
    };
    /** Get Users */
    readonly get: operations["admin_user_get_users"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/users/reports/verification": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Users Verification */
    readonly get: operations["admin_user_report_users_verification"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/auth/api-tokens": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List Tokens */
    readonly get: operations["admin_auth_list_tokens"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/auth/reports/api-tokens": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Tokens Api Tokens */
    readonly get: operations["admin_auth_report_tokens_api_tokens"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/auth/sessions": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List Sessions */
    readonly get: operations["admin_auth_search_sessions"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/auth/reports/sessions": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Sessions Sessions */
    readonly get: operations["admin_auth_report_sessions_sessions"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/auth/me": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get Identity */
    readonly get: operations["admin_auth_identity"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/auth/audit-events": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List Audit */
    readonly get: operations["admin_auth_audit_events"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/auth/users/{user_uuid}/sessions": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly user_uuid: string;
      };
      readonly cookie?: never;
    };
    /**
     * List a user's sessions
     * @description Requires a live administrator session. Managing administrators requires superadmin. Includes revoked and expired sessions, ordered by creation time and UUID descending.
     */
    readonly get: operations["admin_auth_list_sessions"];
    readonly put?: never;
    readonly post?: never;
    /**
     * Revoke all current sessions without banning the user
     * @description Requires a live administrator session; superadmin for administrator targets. Does not prevent signing in again. Idempotent.
     */
    readonly delete: operations["admin_auth_revoke_sessions"];
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/auth/users/{user_uuid}/sessions/{session_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly user_uuid: string;
        readonly session_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    readonly post?: never;
    /**
     * Revoke one owned session without banning the user
     * @description Requires a live administrator session; superadmin for administrator targets. Idempotent.
     */
    readonly delete: operations["admin_auth_revoke_session"];
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/auth/users/{user_uuid}/ban": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly user_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    /**
     * Deactivate a user and revoke all sessions atomically
     * @description Requires a live administrator session; superadmin for administrator targets. Idempotent.
     */
    readonly put: operations["admin_auth_ban_user"];
    readonly post?: never;
    /**
     * Reactivate a user without restoring old credentials
     * @description Requires a live administrator session; superadmin for administrator targets. Idempotent.
     */
    readonly delete: operations["admin_auth_unban_user"];
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/auth/api-tokens/{token_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly token_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    readonly post?: never;
    /** Revoke a user's machine credential with current administrator permissions */
    readonly delete: operations["admin_auth_revoke_api_token"];
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/auth/sms-tests": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Queue a verification SMS delivery test
     * @description Requires a live administrator browser session. Sends a random six-digit code using the existing verification SMS template. The code cannot authenticate or reset a password; existing challenges are unchanged. A 202 response confirms queue acceptance, not delivery. Limited to 5 requests per minute per administrator and the shared phone send budget. Each retry queues another message and consumes the same budgets.
     */
    readonly post: operations["admin_auth_test_sms"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/subscription/activate": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Activate User Subscription */
    readonly post: operations["admin_subscription_activate_user_subscription"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/subscription/deactivate": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Deactivate User Subscription */
    readonly post: operations["admin_subscription_deactivate_user_subscription"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/studio/caption-presets": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /**
     * List Caption Presets
     * @description The admin's presets in display order, hidden ones included.
     */
    readonly get: operations["admin_studio_list_caption_presets"];
    readonly put?: never;
    /** Create Caption Preset */
    readonly post: operations["admin_studio_create_caption_preset"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/studio/caption-presets/order": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    /**
     * Reorder Caption Presets
     * @description Show these presets first, in this order, in one step.
     */
    readonly put: operations["admin_studio_reorder_caption_presets"];
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/studio/caption-presets/{preset_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly preset_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    /**
     * Update Caption Preset
     * @description Replace every field of one of the admin's presets.
     */
    readonly put: operations["admin_studio_update_caption_preset"];
    readonly post?: never;
    /**
     * Delete Caption Preset
     * @description Remove one of the admin's presets; copies users already saved are theirs and stay.
     */
    readonly delete: operations["admin_studio_delete_caption_preset"];
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/wallet/topup-policy": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get how wallet top-ups are priced */
    readonly get: operations["admin_wallet_get_topup_policy"];
    /** Set our profit, the charge range and the discount tiers of wallet top-ups */
    readonly put: operations["admin_wallet_update_topup_policy"];
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/wallets/{wallet_uuid}/transactions": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly wallet_uuid: string;
      };
      readonly cookie?: never;
    };
    /** Get Wallet Transactions */
    readonly get: operations["admin_wallets_get_wallet_transactions"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/wallets/{wallet_uuid}/charge": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly wallet_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Charge Wallet */
    readonly post: operations["admin_wallets_charge_wallet"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/currency-exchange-rate/refresh": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Refresh Currency Exchange Rate */
    readonly post: operations["admin_exchange_rate_refresh"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/currency-exchange-rate": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Latest Exchange Rate */
    readonly get: operations["admin_exchange_rate_latest"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/file-manager/files/{file_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly file_uuid: string;
      };
      readonly cookie?: never;
    };
    /** Get File */
    readonly get: operations["admin_file_manager_get_file"];
    readonly put?: never;
    readonly post?: never;
    /**
     * Delete File
     * @description Delete an active file as administrator. Managed deletion commits a logical retirement before success and preserves held bytes for claimed cleanup. Legacy deletion retains existing storage behavior. Failed or unknown commits return an error; inspect state before retrying.
     */
    readonly delete: operations["admin_file_manager_delete_file"];
    readonly options?: never;
    readonly head?: never;
    /** Update File */
    readonly patch: operations["admin_file_manager_update_file"];
    readonly trace?: never;
  };
  readonly "/api/admin/v1/file-manager/files/delete-bulk": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Delete Bulk Files
     * @description Delete active files as administrator. Managed-only batches retire atomically before success and deduplicate UUIDs in first-occurrence order. Missing/expired/deleted targets return 404 before mutation. Mixed managed/legacy batches return 409 without mutation; submit separate batches. Legacy-only batches retain existing storage deletion behavior. Failed or unknown commits require reading current state before retrying.
     */
    readonly post: operations["admin_file_manager_delete_bulk_files"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/file-manager/files/{file_uuid}/presigned-urls": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly file_uuid: string;
      };
      readonly cookie?: never;
    };
    /** Preview File */
    readonly get: operations["admin_file_preview"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-task/users/{user_uuid}/messages/{task_message_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly user_uuid: string;
        readonly task_message_uuid: string;
      };
      readonly cookie?: never;
    };
    /** Check User Task Result */
    readonly get: operations["admin_ai_task_check_user_task_result"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-gateway/generations/{generation_uuid}/external-task": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly generation_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Record External Task */
    readonly post: operations["admin_ai_gateway_generation_external_task"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-gateway/generations/{generation_uuid}/cost": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly generation_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Set Cost */
    readonly post: operations["admin_ai_gateway_generation_set_cost"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-gateway/generations/{generation_uuid}/fail": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly generation_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Fail Generation */
    readonly post: operations["admin_ai_gateway_generation_fail"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-registry/providers/{ai_provider_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly ai_provider_uuid: string;
      };
      readonly cookie?: never;
    };
    /** Get Provider */
    readonly get: operations["admin_ai_registry_get_provider"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    /** Update Provider */
    readonly patch: operations["admin_ai_registry_update_provider"];
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-registry/models/{ai_model_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly ai_model_uuid: string;
      };
      readonly cookie?: never;
    };
    /** Get Model */
    readonly get: operations["admin_ai_registry_get_model"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    /** Update Model */
    readonly patch: operations["admin_ai_registry_update_model"];
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-registry/models/{ai_model_uuid}/providers": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly ai_model_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Add Provider To Model */
    readonly post: operations["admin_ai_registry_add_provider_to_model"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-registry/models/order": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    /**
     * Reorder Models
     * @description Show these models to users in this order, within the places they already hold in the catalog.
     */
    readonly put: operations["admin_ai_registry_reorder_models"];
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-registry/models/{ai_model_uuid}/providers/order": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly ai_model_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    /** Reorder Model Providers */
    readonly put: operations["admin_ai_registry_reorder_model_providers"];
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/ai-registry/models/{ai_model_uuid}/providers/{ai_provider_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly ai_model_uuid: string;
        readonly ai_provider_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    /** Update Provider Link */
    readonly patch: operations["admin_ai_registry_update_provider_link"];
    readonly trace?: never;
  };
  readonly "/api/admin/v1/llm-gateway/model-imports": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Create or update a model, its provider links and their LLM prices in one transaction */
    readonly post: operations["admin_llm_gateway_import_model_route"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/llm-gateway/models/{ai_model_id}/links": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly ai_model_id: string;
      };
      readonly cookie?: never;
    };
    /** The LLM prices of every provider link of a model; null where a link has none */
    readonly get: operations["admin_llm_gateway_list_link_pricing_route"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/llm-gateway/links/{link_id}/pricing": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly link_id: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    /** Set the per-1M-token customer and upstream prices that make a registry link an LLM target */
    readonly put: operations["admin_llm_gateway_set_link_pricing_route"];
    readonly post?: never;
    /** Withdraw a registry link from the LLM gateway */
    readonly delete: operations["admin_llm_gateway_clear_link_pricing_route"];
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/llm-gateway/usage": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** What was sold and what it cost, by model, provider and user */
    readonly get: operations["admin_llm_gateway_usage_report_route"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/v1/auth/login": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Sign in with a phone number and password */
    readonly post: operations["auth_login"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/v1/auth/csrf": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Recover the refresh CSRF value after a page reload */
    readonly get: operations["auth_csrf"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/v1/auth/refresh": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Refresh an existing session
     * @description Use credentials: include and X-CSRF-TOKEN. Coordinate refresh across tabs. Retries share a fixed 10-second grace window; the session expires 30 days after login.
     */
    readonly post: operations["auth_refresh"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/v1/auth/logout": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Revoke this session
     * @description Repeated logout with a valid refresh signature and CSRF returns 204.
     */
    readonly post: operations["auth_logout"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/v1/auth/logout-all": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Revoke all of your browser sessions */
    readonly post: operations["auth_logout_all"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/v1/auth/registration-challenges": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Request a registration code
     * @description Returns the same challenge shape for new and existing accounts. No session is created.
     */
    readonly post: operations["auth_registration_challenge"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/v1/auth/registrations": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Verify a registration code and create a session */
    readonly post: operations["auth_register"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/v1/auth/challenges/{challenge_id}/resend": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly challenge_id: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Resend a registration or password reset code
     * @description Requires an unexpired challenge. Replaces the code without resetting its attempt budget.
     */
    readonly post: operations["auth_challenge_resend"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/v1/auth/password-reset-challenges": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Request a password reset code
     * @description Returns the same challenge shape for eligible and unknown phone numbers.
     */
    readonly post: operations["auth_password_reset_challenge"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/v1/auth/password-resets": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Reset a password with an OTP and revoke all sessions
     * @description Does not sign in automatically. Registration codes cannot reset passwords.
     */
    readonly post: operations["auth_password_reset"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/v1/auth/password-changes": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Change a password and revoke all sessions
     * @description Requires the current password and a live access session. Sign in again after success.
     */
    readonly post: operations["auth_password_change"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/v1/auth/start": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Start sign-in or registration with a phone number
     * @description Returns password for existing or unavailable accounts. Registerable numbers receive a registration challenge and an SMS is queued. This endpoint reveals account registration state. Repeated requests consume the shared phone/IP send budget and replace the registration code.
     */
    readonly post: operations["auth_start"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/v1/auth/api-tokens": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List your machine credentials without raw tokens */
    readonly get: operations["auth_list_api_tokens"];
    readonly put?: never;
    /** Create a machine credential; raw token is returned only once */
    readonly post: operations["auth_create_api_token"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/v1/auth/api-tokens/{token_uuid}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly token_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    readonly post?: never;
    /** Revoke your token; repeat revocation is idempotent */
    readonly delete: operations["auth_revoke_api_token"];
    readonly options?: never;
    readonly head?: never;
    /** Update an active token's name or daily/monthly spend limits without revoking it */
    readonly patch: operations["auth_update_api_token"];
    readonly trace?: never;
  };
}
export type webhooks = Record<string, never>;
export interface components {
  schemas: {
    /** ActivateUserSubscriptionRequest */
    readonly ActivateUserSubscriptionRequest: {
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /**
       * Plan Uuid
       * Format: uuid
       */
      readonly plan_uuid: string;
    };
    /**
     * AdminCaptionPresetResponse
     * @description A preset as the admin lists it: one the template cannot read is still listed, so that it can be deleted.
     */
    readonly AdminCaptionPresetResponse: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /** Name */
      readonly name: string;
      /** @description Null when the stored look is not a valid template; such a preset can only be deleted. */
      readonly config: components["schemas"]["CaptionTemplate-Output"] | null;
      /** Schema Version */
      readonly schema_version: number;
      /** Is Active */
      readonly is_active: boolean;
      /** Sort Order */
      readonly sort_order: number;
      /** Source Preset Uuid */
      readonly source_preset_uuid: string | null;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
    };
    /** AdminIdentityResponse */
    readonly AdminIdentityResponse: {
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /** Scopes */
      readonly scopes: readonly string[];
    };
    /** AdminPage */
    readonly AdminPage_AdminReportBucket_: {
      /** Items */
      readonly items: readonly components["schemas"]["AdminReportBucket"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_AuditRow_: {
      /** Items */
      readonly items: readonly components["schemas"]["AuditRow"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_FilesRow_: {
      /** Items */
      readonly items: readonly components["schemas"]["FilesRow"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_GenerationDetail_: {
      /** Items */
      readonly items: readonly components["schemas"]["GenerationDetail"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_MessageRow_: {
      /** Items */
      readonly items: readonly components["schemas"]["MessageRow"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_ModelsRow_: {
      /** Items */
      readonly items: readonly components["schemas"]["ModelsRow"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_PaymentsRow_: {
      /** Items */
      readonly items: readonly components["schemas"]["PaymentsRow"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_PlansRow_: {
      /** Items */
      readonly items: readonly components["schemas"]["PlansRow"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_ProvidersRow_: {
      /** Items */
      readonly items: readonly components["schemas"]["ProvidersRow"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_SessionsRow_: {
      /** Items */
      readonly items: readonly components["schemas"]["SessionsRow"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_SubscriptionOperationRow_: {
      /** Items */
      readonly items: readonly components["schemas"]["SubscriptionOperationRow"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_SubscriptionsRow_: {
      /** Items */
      readonly items: readonly components["schemas"]["SubscriptionsRow"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_TasksRow_: {
      /** Items */
      readonly items: readonly components["schemas"]["TasksRow"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_TokensRow_: {
      /** Items */
      readonly items: readonly components["schemas"]["TokensRow"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_TransactionsRow_: {
      /** Items */
      readonly items: readonly components["schemas"]["TransactionsRow"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_UsersRow_: {
      /** Items */
      readonly items: readonly components["schemas"]["UsersRow"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminPage */
    readonly AdminPage_WalletsRow_: {
      /** Items */
      readonly items: readonly components["schemas"]["WalletsRow"][];
      /** Total Count */
      readonly total_count: number;
      /** Offset */
      readonly offset: number;
      /** Limit */
      readonly limit: number;
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminReasonRequest */
    readonly AdminReasonRequest: {
      /** Reason */
      readonly reason: string;
    };
    /** AdminReportBucket */
    readonly AdminReportBucket: {
      /** Key */
      readonly key: string;
      /** Count */
      readonly count: number;
      /**
       * Amount Usdmicro
       * @default 0
       */
      readonly amount_usdmicro: number;
      /**
       * Amount Irr
       * @default 0
       */
      readonly amount_irr: number;
      /**
       * Bytes
       * @default 0
       */
      readonly bytes: number;
    };
    /** AdminSessionListResponse */
    readonly AdminSessionListResponse: {
      /** Items */
      readonly items: readonly components["schemas"]["AdminSessionResponse"][];
      /** Has Next */
      readonly has_next: boolean;
    };
    /** AdminSessionResponse */
    readonly AdminSessionResponse: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Expires At
       * Format: date-time
       */
      readonly expires_at: string;
      /** Revoked At */
      readonly revoked_at: string | null;
    };
    /**
     * AdminSort
     * @enum {string}
     */
    readonly AdminSort: "-created_at" | "created_at";
    /** AdminTopupPolicyResponse */
    readonly AdminTopupPolicyResponse: {
      /** Min Amount Usdmicro */
      readonly min_amount_usdmicro: number;
      /** Max Amount Usdmicro */
      readonly max_amount_usdmicro: number;
      /** Tiers */
      readonly tiers: readonly components["schemas"]["TopupTierSchema"][];
      /** Profit Percent */
      readonly profit_percent: number;
    };
    /**
     * AiRegistryModeDefinition
     * @description A mode a model offers.
     */
    readonly AiRegistryModeDefinition: {
      /** Value */
      readonly value: string;
    };
    /** AiRegistryModelCreateRequest */
    readonly AiRegistryModelCreateRequest: {
      readonly model_owner: components["schemas"]["AiRegistryModelOwnerEnum"];
      /** Name */
      readonly name: string;
      /** Display Name */
      readonly display_name?: string | null;
      /** Description */
      readonly description?: string | null;
      /** Icon Url */
      readonly icon_url?: string | null;
      /** Modes Supported */
      readonly modes_supported?: {
        readonly [
          key: string
        ]: components["schemas"]["AiRegistryModeDefinition"];
      };
      /** Canonical Ui Schema */
      readonly canonical_ui_schema?: {
        readonly [key: string]: unknown;
      };
      /** Tags */
      readonly tags?: readonly string[];
      /** Supported Inputs */
      readonly supported_inputs?: readonly components["schemas"]["AiRegistryModelSupportedTypesEnum"][];
      /** Supported Outputs */
      readonly supported_outputs?: readonly components["schemas"]["AiRegistryModelSupportedTypesEnum"][];
      /**
       * Is Active
       * @default true
       */
      readonly is_active: boolean;
      /** Meta */
      readonly meta?: {
        readonly [key: string]: unknown;
      };
    };
    /** AiRegistryModelDetail */
    readonly AiRegistryModelDetail: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      readonly model_owner: components["schemas"]["AiRegistryModelOwnerEnum"];
      /** Name */
      readonly name: string;
      /** Display Name */
      readonly display_name: string | null;
      /** Description */
      readonly description: string | null;
      /** Icon Url */
      readonly icon_url: string | null;
      /** Modes Supported */
      readonly modes_supported: {
        readonly [
          key: string
        ]: components["schemas"]["AiRegistryModeDefinition"];
      };
      /** Canonical Ui Schema */
      readonly canonical_ui_schema: {
        readonly [key: string]: unknown;
      };
      /** Tags */
      readonly tags: readonly string[];
      /** Supported Inputs */
      readonly supported_inputs: readonly components["schemas"]["AiRegistryModelSupportedTypesEnum"][];
      /** Supported Outputs */
      readonly supported_outputs: readonly components["schemas"]["AiRegistryModelSupportedTypesEnum"][];
      /** Min Cost */
      readonly min_cost?: number | null;
      /** Max Cost */
      readonly max_cost?: number | null;
      /** Is Active */
      readonly is_active: boolean;
      /**
       * Display Order
       * @default 0
       */
      readonly display_order: number;
      /** Meta */
      readonly meta: {
        readonly [key: string]: unknown;
      };
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
      /** Provider Links */
      readonly provider_links?: readonly components["schemas"]["AiRegistryModelProviderLinkDetail"][];
    };
    /** AiRegistryModelOrderRequest */
    readonly AiRegistryModelOrderRequest: {
      /** Ai Model Uuids */
      readonly ai_model_uuids: readonly string[];
    };
    /**
     * AiRegistryModelOwnerEnum
     * @enum {string}
     */
    readonly AiRegistryModelOwnerEnum:
      | "ALIBABA"
      | "OPEN_AI"
      | "GOOGLE"
      | "BLACK_FOREST_LABS"
      | "K_LING_AI"
      | "BRIA"
      | "BYTE_DANCE"
      | "HEYGEN"
      | "IMAGINE_ART"
      | "LIGHT_TICKS"
      | "MID_JOURNEY"
      | "META"
      | "MINI_MAX"
      | "PIX_VERSE"
      | "PRUNA_AI"
      | "RUNWAY"
      | "SOURCE_FUL"
      | "VIDU"
      | "IDEOGRAM"
      | "X_AI"
      | "ANTHROPIC";
    /** AiRegistryModelProviderLinkCreateRequest */
    readonly AiRegistryModelProviderLinkCreateRequest: {
      /**
       * Ai Provider Uuid
       * Format: uuid
       */
      readonly ai_provider_uuid: string;
      /**
       * Priority
       * @default 10
       */
      readonly priority: number;
      /**
       * Is Active
       * @default true
       */
      readonly is_active: boolean;
      /** Modes */
      readonly modes?: {
        readonly [key: string]: unknown;
      };
      /** Workflow Modes */
      readonly workflow_modes?: readonly string[];
    };
    /** AiRegistryModelProviderLinkDetail */
    readonly AiRegistryModelProviderLinkDetail: {
      /** Ai Provider Id */
      readonly ai_provider_id: number | null;
      /** Ai Model Id */
      readonly ai_model_id: number | null;
      /** Provider Uuid */
      readonly provider_uuid?: string | null;
      /** Priority */
      readonly priority: number;
      /** Is Active */
      readonly is_active: boolean;
      /** Modes */
      readonly modes: {
        readonly [key: string]: unknown;
      };
      /** Workflow Modes */
      readonly workflow_modes?: readonly string[];
    };
    /** AiRegistryModelProviderLinkUpdateRequest */
    readonly AiRegistryModelProviderLinkUpdateRequest: {
      /** Priority */
      readonly priority?: number | null;
      /** Is Active */
      readonly is_active?: boolean | null;
      /** Modes */
      readonly modes?: {
        readonly [key: string]: unknown;
      } | null;
      /** Workflow Modes */
      readonly workflow_modes?: readonly string[] | null;
    };
    /** AiRegistryModelProviderOrderRequest */
    readonly AiRegistryModelProviderOrderRequest: {
      /** Ai Provider Uuids */
      readonly ai_provider_uuids: readonly string[];
    };
    /**
     * AiRegistryModelSupportedTypesEnum
     * @enum {string}
     */
    readonly AiRegistryModelSupportedTypesEnum:
      | "TEXT"
      | "IMAGE"
      | "AUDIO"
      | "VIDEO";
    /** AiRegistryModelUpdateRequest */
    readonly AiRegistryModelUpdateRequest: {
      readonly model_owner?:
        | components["schemas"]["AiRegistryModelOwnerEnum"]
        | null;
      /** Name */
      readonly name?: string | null;
      /** Display Name */
      readonly display_name?: string | null;
      /** Description */
      readonly description?: string | null;
      /** Icon Url */
      readonly icon_url?: string | null;
      /** Modes Supported */
      readonly modes_supported?: {
        readonly [
          key: string
        ]: components["schemas"]["AiRegistryModeDefinition"];
      } | null;
      /** Canonical Ui Schema */
      readonly canonical_ui_schema?: {
        readonly [key: string]: unknown;
      } | null;
      /** Tags */
      readonly tags?: readonly string[] | null;
      /** Supported Inputs */
      readonly supported_inputs?:
        | readonly components["schemas"]["AiRegistryModelSupportedTypesEnum"][]
        | null;
      /** Supported Outputs */
      readonly supported_outputs?:
        | readonly components["schemas"]["AiRegistryModelSupportedTypesEnum"][]
        | null;
      /** Is Active */
      readonly is_active?: boolean | null;
      /** Meta */
      readonly meta?: {
        readonly [key: string]: unknown;
      } | null;
    };
    /** AiRegistryProviderCreateRequest */
    readonly AiRegistryProviderCreateRequest: {
      readonly name: components["schemas"]["AiRegistryProviderNameEnum"];
      /** Display Name */
      readonly display_name?: string | null;
      /** Base Api Url */
      readonly base_api_url?: string | null;
      /** Api Keys */
      readonly api_keys?: readonly components["schemas"]["AiRegistryProviderKeyRequest"][];
      /** Rate Limit Per Min */
      readonly rate_limit_per_min?: number | null;
      /** Cost To Usdmicro */
      readonly cost_to_usdmicro?: number | null;
      /** Meta */
      readonly meta?: {
        readonly [key: string]: unknown;
      };
    };
    /** AiRegistryProviderDetail */
    readonly AiRegistryProviderDetail: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      readonly name: components["schemas"]["AiRegistryProviderNameEnum"];
      /** Display Name */
      readonly display_name: string | null;
      /** Base Api Url */
      readonly base_api_url: string | null;
      /** Rate Limit Per Min */
      readonly rate_limit_per_min: number | null;
      /** Cost To Usdmicro */
      readonly cost_to_usdmicro?: number | null;
      readonly unavailable_reason?:
        | components["schemas"]["AiRegistryProviderUnavailableReasonEnum"]
        | null;
      /**
       * Has Api Key
       * @default false
       */
      readonly has_api_key: boolean;
      /** Api Keys */
      readonly api_keys?: readonly components["schemas"]["AiRegistryProviderKeyDetail"][];
      /** Meta */
      readonly meta: {
        readonly [key: string]: unknown;
      };
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
    };
    /**
     * AiRegistryProviderKeyDetail
     * @description A key as an admin sees it: never its value.
     */
    readonly AiRegistryProviderKeyDetail: {
      /**
       * Id
       * Format: uuid
       */
      readonly id: string;
      /** Label */
      readonly label: string | null;
      readonly unavailable_reason?:
        | components["schemas"]["AiRegistryProviderUnavailableReasonEnum"]
        | null;
    };
    /**
     * AiRegistryProviderKeyRequest
     * @description An existing key by `id` (its value is kept unless `api_key` is sent), or a new one with its value.
     */
    readonly AiRegistryProviderKeyRequest: {
      /** Id */
      readonly id?: string | null;
      /** Label */
      readonly label?: string | null;
      /** Api Key */
      readonly api_key?: string | null;
    };
    /**
     * AiRegistryProviderNameEnum
     * @enum {string}
     */
    readonly AiRegistryProviderNameEnum:
      | "RUNWARE"
      | "AIMLAPI"
      | "KIE"
      | "OPENAI"
      | "GOOGLE"
      | "OPENROUTER";
    /**
     * AiRegistryProviderUnavailableReasonEnum
     * @description Why routing skips a provider for new requests until it is cleared.
     * @enum {string}
     */
    readonly AiRegistryProviderUnavailableReasonEnum:
      | "OUT_OF_CREDIT"
      | "AUTH_FAILED";
    /** AiRegistryProviderUpdateRequest */
    readonly AiRegistryProviderUpdateRequest: {
      /** Display Name */
      readonly display_name?: string | null;
      /** Base Api Url */
      readonly base_api_url?: string | null;
      /** Api Keys */
      readonly api_keys?:
        | readonly components["schemas"]["AiRegistryProviderKeyRequest"][]
        | null;
      /** Rate Limit Per Min */
      readonly rate_limit_per_min?: number | null;
      /** Cost To Usdmicro */
      readonly cost_to_usdmicro?: number | null;
      readonly unavailable_reason?:
        | components["schemas"]["AiRegistryProviderUnavailableReasonEnum"]
        | null;
      /** Meta */
      readonly meta?: {
        readonly [key: string]: unknown;
      } | null;
    };
    /**
     * AiTaskMessageError
     * @description Structured, actionable error details for client applications.
     */
    readonly AiTaskMessageError: {
      /** @description High-level category of the generation failure. */
      readonly reason: components["schemas"]["GenerationFailureReasonEnum"];
      /**
       * Message
       * @description Persian localized user-facing explanation.
       */
      readonly message: string;
      /**
       * Message Key
       * @description Translation key for client-side localization.
       */
      readonly message_key?: string | null;
      /** @description Prescribed client action after this failure. */
      readonly action: components["schemas"]["GenerationFailureActionEnum"];
      /**
       * Retryable
       * @description Whether the client should allow resubmitting the request.
       */
      readonly retryable: boolean;
      /**
       * Target
       * @description Specific target component of the failure if known (prompt, reference_image).
       */
      readonly target?: string | null;
    };
    /**
     * AiTaskMessageResponse
     * @description Standardized representation of a single message within an AI task conversation.
     */
    readonly AiTaskMessageResponse: {
      /**
       * Uuid
       * Format: uuid
       * @description Unique identifier of this task message.
       */
      readonly uuid: string;
      /**
       * @description Role of the message creator: USER for user requests, ASSISTANT for AI outputs.
       * @example ASSISTANT
       */
      readonly role: components["schemas"]["AiTaskRuleEnum"];
      /**
       * @description Current processing status of this message (e.g. SUCCESS, FAILED, IN_PROGRESS).
       * @example SUCCESS
       */
      readonly task_status?:
        | components["schemas"]["AiTaskMessageStatusEnum"]
        | null;
      /**
       * Message
       * @description Text content, normalized prompt, or error explanation associated with this message.
       */
      readonly message?: string | null;
      /**
       * Ai Model Uuid
       * @description UUID of the AI model executed for this message, if applicable.
       */
      readonly ai_model_uuid?: string | null;
      /**
       * Ai Model Config
       * @description Model parameters used and internal output registry.
       */
      readonly ai_model_config?: {
        readonly [key: string]: unknown;
      };
      /**
       * Under Review
       * @description The generation stopped for a support review while still PENDING or IN_PROGRESS. It is not generating; support will finish or fail it, and nothing is charged before that. Keep polling: the status moves on once support acts.
       * @default false
       */
      readonly under_review: boolean;
      /** @description Structured error details when the message failed, parsed from internal config. */
      readonly error: components["schemas"]["AiTaskMessageError"] | null;
      /**
       * Metadata
       * @description Non-sensitive generation metadata (seed, dimensions) if returned by the provider.
       */
      readonly metadata: {
        readonly [key: string]: unknown;
      };
      /**
       * Output File Uuids
       * @description Strongly-typed list of generated output file UUIDs extracted from generation results.
       */
      readonly output_file_uuids: readonly string[];
    };
    /**
     * AiTaskMessageStatusEnum
     * @enum {string}
     */
    readonly AiTaskMessageStatusEnum:
      | "PENDING"
      | "IN_PROGRESS"
      | "SUCCESS"
      | "FAILED";
    /**
     * AiTaskRuleEnum
     * @enum {string}
     */
    readonly AiTaskRuleEnum:
      | "SYSTEM"
      | "USER"
      | "ASSISTANT"
      | "TOOL"
      | "FUNCTION"
      | "INLINE";
    /**
     * AiTaskTypeEnum
     * @enum {string}
     */
    readonly AiTaskTypeEnum: "TEXT" | "IMAGE" | "AUDIO" | "VIDEO";
    /** Animator */
    readonly Animator: {
      readonly select: components["schemas"]["Selector"];
      /**
       * Trigger
       * @enum {string}
       */
      readonly trigger: "enter" | "exit" | "active" | "loop";
      /**
       * From
       * @enum {string}
       */
      readonly from: "page" | "word";
      /** Durationms */
      readonly durationMs: number;
      /** Delayms */
      readonly delayMs: number;
      /** Staggerms */
      readonly staggerMs: number;
      /**
       * Ease
       * @enum {string}
       */
      readonly ease:
        | "linear"
        | "power2.out"
        | "power3.out"
        | "power2.inOut"
        | "back.out"
        | "bounce.out"
        | "elastic.out"
        | "expo.out"
        | "sine.inOut";
      /**
       * Props
       * @description Each is [from, to]. Opacity, scale, scaleX, scaleY and reveal multiply; x and y (in font sizes), rotate and skewX (degrees), blur (px) and glow add; tint (0 to 1) mixes the text colour toward `tint`.
       */
      readonly props: {
        readonly [key: string]: readonly [number, number];
      };
      readonly jitter: components["schemas"]["Jitter"];
      /**
       * Tint
       * @description The colour `tint` mixes toward and the colour of `glow`.
       */
      readonly tint: string;
      /** Seed */
      readonly seed: number;
      /**
       * After
       * @enum {string}
       */
      readonly after: "revert" | "keep";
      /** Periodms */
      readonly periodMs: number;
    };
    /**
     * ApplicationErrorCode
     * @enum {integer}
     */
    readonly ApplicationErrorCode:
      | 900
      | 901
      | 902
      | 999
      | 1000
      | 1100
      | 1103
      | 1104
      | 1106
      | 1107
      | 1108
      | 1109
      | 1200
      | 1201
      | 1202
      | 1203
      | 1204
      | 1205
      | 1206
      | 1300
      | 1301
      | 1302
      | 1303
      | 1304
      | 1305
      | 1306
      | 1307
      | 1308
      | 1309
      | 1310
      | 1400
      | 1401
      | 1402
      | 1500
      | 1501
      | 1502
      | 1503
      | 1504
      | 1505
      | 1506
      | 1507
      | 1600
      | 1601
      | 1602
      | 1603
      | 1604
      | 1605
      | 1700
      | 1701
      | 1702
      | 1800
      | 1801
      | 1802
      | 1803
      | 1804
      | 1805
      | 1806
      | 1807
      | 1808
      | 1810
      | 1811
      | 1812
      | 1813
      | 1814
      | 1815
      | 1816
      | 1900
      | 1901
      | 1904
      | 1906
      | 1907
      | 1908
      | 1909
      | 1910
      | 1911
      | 1912
      | 1913
      | 1914
      | 1915;
    /** ApplicationErrorResponse */
    readonly ApplicationErrorResponse: {
      /**
       * Detail
       * @description Translated error message or validation details.
       */
      readonly detail: unknown;
      /** @description Stable application status code for frontend handling. */
      readonly status_code: components["schemas"]["ApplicationErrorCode"];
      /**
       * Request Id
       * @description Correlation id for tracing the request.
       */
      readonly request_id?: string | null;
      /**
       * Retry After
       * @description Seconds until a rate-limited request can retry.
       */
      readonly retry_after?: number | null;
      /**
       * Required Scopes
       * @description Subscription scopes required to perform the operation.
       */
      readonly required_scopes?: readonly string[] | null;
      /**
       * Required Kind
       * @description Subscription kind (core or caption) the user has to buy to perform the operation.
       */
      readonly required_kind?: string | null;
    };
    /** AuditRow */
    readonly AuditRow: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * Actor Uuid
       * Format: uuid
       */
      readonly actor_uuid: string;
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /** Action */
      readonly action: string;
      /** Resource Uuid */
      readonly resource_uuid: string | null;
      /** Reason */
      readonly reason: string | null;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
    };
    /** Base */
    readonly Base: {
      readonly font: components["schemas"]["Font"];
      readonly text: components["schemas"]["Text"];
      readonly fill: components["schemas"]["Fill"];
      readonly stroke: components["schemas"]["Stroke"];
      readonly shadow: components["schemas"]["Shadow"];
    };
    /** Box */
    readonly Box: {
      /** Enabled */
      readonly enabled: boolean;
      /** Color */
      readonly color: string;
      /** Opacity */
      readonly opacity: number;
      /** Padding */
      readonly padding: number;
      /** Radius */
      readonly radius: number;
    };
    /** CaptionPresetListResponse */
    readonly CaptionPresetListResponse: {
      /** Items */
      readonly items: readonly components["schemas"]["AdminCaptionPresetResponse"][];
    };
    /** CaptionPresetOrderRequest */
    readonly CaptionPresetOrderRequest: {
      /**
       * Preset Uuids
       * @description Presets to show first, in this order; each at most once.
       */
      readonly preset_uuids: readonly string[];
    };
    /** CaptionPresetResponse */
    readonly CaptionPresetResponse: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /** Name */
      readonly name: string;
      readonly config: components["schemas"]["CaptionTemplate-Output"];
      /** Schema Version */
      readonly schema_version: number;
      /** Is Active */
      readonly is_active: boolean;
      /** Sort Order */
      readonly sort_order: number;
      /** Source Preset Uuid */
      readonly source_preset_uuid: string | null;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
    };
    /** CaptionTemplate */
    readonly "CaptionTemplate-Input": {
      /**
       * Version
       * @constant
       */
      readonly version: 1;
      /**
       * Requires
       * @description Drawing capabilities a client must have to show this template as designed. Recorded now; a client that lacks one is not yet asked to degrade.
       */
      readonly requires: readonly string[];
      readonly base: components["schemas"]["Base"];
      readonly layout: components["schemas"]["Layout"];
      readonly box: components["schemas"]["Box"];
      readonly states: components["schemas"]["States-Input"];
      /** Roles */
      readonly roles: {
        readonly [key: string]: components["schemas"]["RoleStyle-Input"];
      };
      /** Rolerules */
      readonly roleRules: readonly components["schemas"]["RoleRule"][];
      /** Animators */
      readonly animators: readonly components["schemas"]["Animator"][];
      /** Decorations */
      readonly decorations: readonly components["schemas"]["Decoration"][];
      readonly emoji: components["schemas"]["Emoji"];
    };
    /** CaptionTemplate */
    readonly "CaptionTemplate-Output": {
      /**
       * Version
       * @constant
       */
      readonly version: 1;
      /**
       * Requires
       * @description Drawing capabilities a client must have to show this template as designed. Recorded now; a client that lacks one is not yet asked to degrade.
       */
      readonly requires: readonly string[];
      readonly base: components["schemas"]["Base"];
      readonly layout: components["schemas"]["Layout"];
      readonly box: components["schemas"]["Box"];
      readonly states: components["schemas"]["States-Output"];
      /** Roles */
      readonly roles: {
        readonly [key: string]: components["schemas"]["RoleStyle-Output"];
      };
      /** Rolerules */
      readonly roleRules: readonly components["schemas"]["RoleRule"][];
      /** Animators */
      readonly animators: readonly components["schemas"]["Animator"][];
      /** Decorations */
      readonly decorations: readonly components["schemas"]["Decoration"][];
      readonly emoji: components["schemas"]["Emoji"];
    };
    /** ChargeWalletRequest */
    readonly ChargeWalletRequest: {
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /** Amount Usdmicro */
      readonly amount_usdmicro: number;
      /** Meta */
      readonly meta?: {
        readonly [key: string]: unknown;
      };
    };
    /**
     * CreateSubscriptionPlanRequest
     * @description Request payload for creating a subscription plan.
     */
    readonly CreateSubscriptionPlanRequest: {
      /**
       * @description The product the plan is for. It is fixed when the plan is created.
       * @default core
       */
      readonly kind: components["schemas"]["SubscriptionKind"];
      /** Name */
      readonly name: string;
      /** Display Name */
      readonly display_name?: string | null;
      /** Description */
      readonly description?: string | null;
      /** Scopes */
      readonly scopes?: readonly string[];
      /** Allowed Models */
      readonly allowed_models?: readonly string[];
      /** Base Price Usdmicro */
      readonly base_price_usdmicro: number;
      /** Discounted Price Usdmicro */
      readonly discounted_price_usdmicro: number;
      /**
       * Duration Days
       * @default 30
       */
      readonly duration_days: number;
      /** Balance Gift Amount Usdmicro */
      readonly balance_gift_amount_usdmicro?: number | null;
      readonly settings?: components["schemas"]["PlanSettings"];
      /** Meta */
      readonly meta?: {
        readonly [key: string]: unknown;
      } | null;
      /**
       * Is Active
       * @default true
       */
      readonly is_active: boolean;
      /**
       * Is Recommended
       * @default false
       */
      readonly is_recommended: boolean;
      /**
       * Is Default
       * @default false
       */
      readonly is_default: boolean;
    };
    /** CreateWalletTransactionResponse */
    readonly CreateWalletTransactionResponse: {
      /**
       * Wallet Uuid
       * Format: uuid
       */
      readonly wallet_uuid: string;
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /** Amount Usdmicro */
      readonly amount_usdmicro: number;
      /** Old Balance Usdmicro */
      readonly old_balance_usdmicro: number;
      /** New Balance Usdmicro */
      readonly new_balance_usdmicro: number;
      /**
       * Transaction Uuid
       * Format: uuid
       */
      readonly transaction_uuid: string;
      /** Meta */
      readonly meta: {
        readonly [key: string]: unknown;
      };
      /** Performed By Admin Uuid */
      readonly performed_by_admin_uuid: string | null;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
    };
    /** CurrencyExchangeRateRefreshResponse */
    readonly CurrencyExchangeRateRefreshResponse: {
      readonly from_currency: components["schemas"]["CurrencyUnitEnum"];
      readonly to_currency: components["schemas"]["CurrencyUnitEnum"];
      /** Value */
      readonly value: string;
      /**
       * Date
       * Format: date-time
       */
      readonly date: string;
    };
    /**
     * CurrencyUnitEnum
     * @enum {string}
     */
    readonly CurrencyUnitEnum: "USD" | "IRR" | "USDMICRO";
    /** DeactivateUserSubscriptionRequest */
    readonly DeactivateUserSubscriptionRequest: {
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /** @default core */
      readonly kind: components["schemas"]["SubscriptionKind"];
    };
    /** Decoration */
    readonly Decoration: {
      /**
       * Kind
       * @enum {string}
       */
      readonly kind:
        | "pill"
        | "underline"
        | "marker"
        | "wipe"
        | "frame"
        | "strike"
        | "squiggle"
        | "circle"
        | "sparkle"
        | "shine"
        | "progress";
      readonly select: components["schemas"]["DecorationSelect"];
      /** Color */
      readonly color: string;
      /**
       * Size
       * @description Thickness of an underline or marker, or padding of a pill.
       */
      readonly size: number;
      /** Radius */
      readonly radius: number;
      /**
       * Reveal
       * @enum {string}
       */
      readonly reveal: "fade" | "sweep";
      /**
       * Count
       * @description How many stars a `sparkle` throws.
       */
      readonly count: number;
    };
    /** DecorationSelect */
    readonly DecorationSelect: {
      /** Roles */
      readonly roles: readonly string[];
      /** States */
      readonly states: readonly components["schemas"]["WordState"][];
    };
    /** Emoji */
    readonly Emoji: {
      /** Enabled */
      readonly enabled: boolean;
      /** Size */
      readonly size: number;
    };
    /** FileManagerAdminDeleteBulkRequest */
    readonly FileManagerAdminDeleteBulkRequest: {
      /** File Uuids */
      readonly file_uuids: readonly string[];
    };
    /** FileManagerAdminDeleteBulkResponse */
    readonly FileManagerAdminDeleteBulkResponse: {
      /** Files */
      readonly files: readonly components["schemas"]["FileManagerAdminFileResponse"][];
    };
    /** FileManagerAdminFileResponse */
    readonly FileManagerAdminFileResponse: {
      /** User Id */
      readonly user_id: number;
      /** File Name */
      readonly file_name: string;
      /** File Size */
      readonly file_size: number;
      /** Content Type */
      readonly content_type: string;
      /**
       * Is Public
       * @default true
       */
      readonly is_public: boolean;
      /** Meta */
      readonly meta?: {
        readonly [key: string]: unknown;
      };
      /** Created At */
      readonly created_at?: string | null;
      /** Updated At */
      readonly updated_at?: string | null;
      /** Expire At */
      readonly expire_at?: string | null;
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
    };
    /** FileManagerAdminUpdateFileRequest */
    readonly FileManagerAdminUpdateFileRequest: {
      /** File Name */
      readonly file_name: string;
      /** Meta */
      readonly meta?: {
        readonly [key: string]: unknown;
      };
    };
    /** FileManagerPresignedUrlsResponse */
    readonly FileManagerPresignedUrlsResponse: {
      /**
       * File Uuid
       * Format: uuid
       */
      readonly file_uuid: string;
      /** Preview Url */
      readonly preview_url: string;
      /** Download Url */
      readonly download_url: string;
      /**
       * Expire At
       * Format: date-time
       */
      readonly expire_at: string;
      /** File Size */
      readonly file_size: number;
      /** Content Type */
      readonly content_type: string;
    };
    /** FilesRow */
    readonly FilesRow: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /** File Name */
      readonly file_name: string;
      /** File Size */
      readonly file_size: number;
      /** Content Type */
      readonly content_type: string;
      /** Is Public */
      readonly is_public: boolean;
      /** Expire At */
      readonly expire_at: string | null;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
    };
    /** Fill */
    readonly Fill: {
      /** Color */
      readonly color: string;
      readonly gradient: components["schemas"]["Gradient"];
      /**
       * Palette
       * @description Colours the words take in turn, when a word has none of its own.
       */
      readonly palette: readonly string[];
    };
    /** Font */
    readonly Font: {
      /** Family */
      readonly family: string;
      /** Size */
      readonly size: number;
      /** Weight */
      readonly weight: number;
      /** Italic */
      readonly italic: boolean;
    };
    /** GenerationActionRequest */
    readonly GenerationActionRequest: {
      /** Reason */
      readonly reason: string;
    };
    /**
     * GenerationDetail
     * @description The workflow state of one generation, with its endpoint and the Wallet reservation it holds.
     */
    readonly GenerationDetail: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /** Model Uuid */
      readonly model_uuid: string | null;
      /** Model Name */
      readonly model_name: string | null;
      /** Provider Uuid */
      readonly provider_uuid: string | null;
      /** Provider Name */
      readonly provider_name: string | null;
      readonly status: components["schemas"]["GenerationStatusEnum"];
      readonly review_reason:
        | components["schemas"]["GenerationReviewReasonEnum"]
        | null;
      /** Last Error */
      readonly last_error: string | null;
      /** Attempts */
      readonly attempts: number;
      /** Unreadable Polls */
      readonly unreadable_polls: number;
      /** Next Run At */
      readonly next_run_at: string | null;
      /** Has External Task */
      readonly has_external_task: boolean;
      /** Estimated Cost Usdmicro */
      readonly estimated_cost_usdmicro: number | null;
      /** Actual Cost Usdmicro */
      readonly actual_cost_usdmicro: number | null;
      /** Reservation Status */
      readonly reservation_status: string | null;
      /** Reserved Usdmicro */
      readonly reserved_usdmicro: number | null;
      /** Release Reason */
      readonly release_reason: string | null;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
    };
    /** GenerationExternalTaskRequest */
    readonly GenerationExternalTaskRequest: {
      /** Reason */
      readonly reason: string;
      /** External Task Id */
      readonly external_task_id: string;
    };
    /**
     * GenerationFailureActionEnum
     * @description What the client should offer the user after a failure.
     * @enum {string}
     */
    readonly GenerationFailureActionEnum:
      | "MODIFY_INPUT"
      | "RETRY_LATER"
      | "RETRY_NOW"
      | "CONTACT_SUPPORT";
    /**
     * GenerationFailureReasonEnum
     * @description Why a generation failed, as far as the user can act on it; the provider's own code is kept apart.
     * @enum {string}
     */
    readonly GenerationFailureReasonEnum:
      | "CONTENT_POLICY"
      | "INVALID_INPUT"
      | "RATE_LIMITED"
      | "PROVIDER_UNAVAILABLE"
      | "PROVIDER_TIMEOUT"
      | "PROVIDER_OUT_OF_CREDIT"
      | "PROVIDER_AUTH_FAILED"
      | "PLATFORM_CONFIGURATION"
      | "PROVIDER_FAILED"
      | "INTERNAL"
      | "OPERATOR";
    /**
     * GenerationReviewReasonEnum
     * @enum {string}
     */
    readonly GenerationReviewReasonEnum:
      | "COST_UNRESOLVED"
      | "RESULT_UNREADABLE";
    /** GenerationReviewResponse */
    readonly GenerationReviewResponse: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      readonly status: components["schemas"]["GenerationStatusEnum"];
      readonly review_reason:
        | components["schemas"]["GenerationReviewReasonEnum"]
        | null;
    };
    /** GenerationSetCostRequest */
    readonly GenerationSetCostRequest: {
      /** Reason */
      readonly reason: string;
      /** Actual Cost Usdmicro */
      readonly actual_cost_usdmicro: number;
    };
    /**
     * GenerationStatusEnum
     * @enum {string}
     */
    readonly GenerationStatusEnum:
      | "PENDING"
      | "SUBMITTING"
      | "WAITING_RESULT"
      | "PROCESSING_OUTPUT"
      | "COMPLETED"
      | "FAILED"
      | "NEEDS_REVIEW";
    /** GetWalletTransactionsResponse */
    readonly GetWalletTransactionsResponse: {
      /**
       * Wallet Uuid
       * Format: uuid
       */
      readonly wallet_uuid: string;
      /**
       * Owner User Uuid
       * Format: uuid
       */
      readonly owner_user_uuid: string;
      /** Transactions */
      readonly transactions: readonly components["schemas"]["WalletTransactionResponse"][];
      /** Has Next */
      readonly has_next: boolean;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
    };
    /** Gradient */
    readonly Gradient: {
      /** Enabled */
      readonly enabled: boolean;
      /** From */
      readonly from: string;
      /** To */
      readonly to: string;
    };
    /** HTTPValidationError */
    readonly HTTPValidationError: {
      /** Detail */
      readonly detail?: readonly components["schemas"]["ValidationError"][];
    };
    /** Jitter */
    readonly Jitter: {
      /** Rotate */
      readonly rotate: number;
      /** X */
      readonly x: number;
      /** Y */
      readonly y: number;
      /** Scale */
      readonly scale: number;
    };
    /** Layout */
    readonly Layout: {
      /**
       * Anchor
       * @enum {string}
       */
      readonly anchor: "top" | "middle" | "bottom";
      /** Offset */
      readonly offset: number;
      /** Maxwidth */
      readonly maxWidth: number;
      /** Wordsperpage */
      readonly wordsPerPage: number;
      /**
       * Paging
       * @default auto
       * @enum {string}
       */
      readonly paging: "word" | "sentence" | "auto";
      /** Pausems */
      readonly pauseMs: number;
      /**
       * Safezone
       * @enum {string}
       */
      readonly safeZone: "none" | "reels";
    };
    /** LinkPricingEntrySchema */
    readonly LinkPricingEntrySchema: {
      /** Link Id */
      readonly link_id: number;
      /** Ai Provider Id */
      readonly ai_provider_id: number;
      readonly pricing: components["schemas"]["LinkPricingSchema"] | null;
    };
    /** LinkPricingSchema */
    readonly LinkPricingSchema: {
      /** Upstream Model */
      readonly upstream_model: string;
      readonly protocol: components["schemas"]["LlmProtocolEnum"];
      readonly customer: components["schemas"]["TokenRatesSchema"];
      readonly upstream: components["schemas"]["TokenRatesSchema"];
    };
    /** LlmErrorResponse */
    readonly LlmErrorResponse: {
      /** Code */
      readonly code: string;
      /** Detail */
      readonly detail: string;
    };
    /** LlmModelUsageSchema */
    readonly LlmModelUsageSchema: {
      /** Model Name */
      readonly model_name: string;
      /** Requests */
      readonly requests: number;
      /** Unanswered */
      readonly unanswered: number;
      /** Input Tokens */
      readonly input_tokens: number;
      /** Output Tokens */
      readonly output_tokens: number;
      /** Charged Usdmicro */
      readonly charged_usdmicro: number;
      /** Upstream Cost Usdmicro */
      readonly upstream_cost_usdmicro: number;
      /** Loss Usdmicro */
      readonly loss_usdmicro: number;
    };
    /**
     * LlmProtocolEnum
     * @description Wire format the Go gateway speaks to the upstream for one target.
     * @enum {string}
     */
    readonly LlmProtocolEnum: "openai_chat" | "anthropic_messages";
    /** LlmProviderUsageSchema */
    readonly LlmProviderUsageSchema: {
      /** Provider Name */
      readonly provider_name: string | null;
      /** Requests */
      readonly requests: number;
      /** Charged Usdmicro */
      readonly charged_usdmicro: number;
      /** Upstream Cost Usdmicro */
      readonly upstream_cost_usdmicro: number;
    };
    /** LlmUsageReportSchema */
    readonly LlmUsageReportSchema: {
      /** Days */
      readonly days: number;
      /** Models */
      readonly models: readonly components["schemas"]["LlmModelUsageSchema"][];
      /** Providers */
      readonly providers: readonly components["schemas"]["LlmProviderUsageSchema"][];
      /** Top Users */
      readonly top_users: readonly components["schemas"]["LlmUserUsageSchema"][];
    };
    /** LlmUserUsageSchema */
    readonly LlmUserUsageSchema: {
      /** User Id */
      readonly user_id: number;
      /** Requests */
      readonly requests: number;
      /** Charged Usdmicro */
      readonly charged_usdmicro: number;
    };
    /** MessageRow */
    readonly MessageRow: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * Task Uuid
       * Format: uuid
       */
      readonly task_uuid: string;
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /** Ai Model Uuid */
      readonly ai_model_uuid: string | null;
      /** Task Status */
      readonly task_status: string | null;
      /** Role */
      readonly role: string;
      /** Message */
      readonly message: string | null;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
    };
    /**
     * ModelImportProviderSchema
     * @description One provider link of the imported model, with the LLM price when it is an LLM link.
     */
    readonly ModelImportProviderSchema: {
      /**
       * Ai Provider Uuid
       * Format: uuid
       */
      readonly ai_provider_uuid: string;
      /**
       * Priority
       * @default 10
       */
      readonly priority: number;
      /**
       * Is Active
       * @default true
       */
      readonly is_active: boolean;
      /** Modes */
      readonly modes?: {
        readonly [key: string]: unknown;
      };
      /** Workflow Modes */
      readonly workflow_modes?: readonly string[];
      readonly llm_pricing?: components["schemas"]["LinkPricingSchema"] | null;
    };
    /** ModelImportResultSchema */
    readonly ModelImportResultSchema: {
      /**
       * Ai Model Uuid
       * Format: uuid
       */
      readonly ai_model_uuid: string;
    };
    /**
     * ModelImportSchema
     * @description A model, its provider links and their LLM prices, applied together or not at all.
     */
    readonly ModelImportSchema: {
      /**
       * Ai Model Uuid
       * @description The model to update; omitted, a new model is created.
       */
      readonly ai_model_uuid?: string | null;
      readonly model: components["schemas"]["AiRegistryModelCreateRequest"];
      /** Providers */
      readonly providers?: readonly components["schemas"]["ModelImportProviderSchema"][];
    };
    /** ModelsRow */
    readonly ModelsRow: {
      /** Description */
      readonly description: string | null;
      /** Icon Url */
      readonly icon_url: string | null;
      /** Supported Inputs */
      readonly supported_inputs: readonly components["schemas"]["AiRegistryModelSupportedTypesEnum"][];
      /** Supported Outputs */
      readonly supported_outputs: readonly components["schemas"]["AiRegistryModelSupportedTypesEnum"][];
      /** Min Cost */
      readonly min_cost?: number | null;
      /** Max Cost */
      readonly max_cost?: number | null;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /** Name */
      readonly name: string;
      /** Display Name */
      readonly display_name: string | null;
      /** Model Owner */
      readonly model_owner: string;
      /** Tags */
      readonly tags: readonly string[];
      /** Is Active */
      readonly is_active: boolean;
      /** Display Order */
      readonly display_order: number;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Is Llm
       * @default false
       */
      readonly is_llm: boolean;
      /**
       * Llm Priced
       * @default false
       */
      readonly llm_priced: boolean;
      /**
       * Active Provider Count
       * @default 0
       */
      readonly active_provider_count: number;
      /**
       * Available Provider Count
       * @default 0
       */
      readonly available_provider_count: number;
    };
    /**
     * PaymentFinancialStatus
     * @enum {string}
     */
    readonly PaymentFinancialStatus: "PENDING" | "SUCCEEDED" | "CLOSED";
    /**
     * PaymentFulfillmentStatus
     * @enum {string}
     */
    readonly PaymentFulfillmentStatus:
      | "NOT_READY"
      | "PENDING"
      | "SUCCEEDED"
      | "NEEDS_REVIEW";
    /** PaymentsRow */
    readonly PaymentsRow: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /** Target Type */
      readonly target_type: string;
      /** Target Id */
      readonly target_id: string;
      /** Financial Status */
      readonly financial_status: string;
      /** Fulfillment Status */
      readonly fulfillment_status: string;
      /** Total Usdmicro */
      readonly total_usdmicro: number;
      /** Total Irr */
      readonly total_irr: number;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Expires At
       * Format: date-time
       */
      readonly expires_at: string;
    };
    /**
     * PlanSettings
     * @description What one subscription plan allows, one key per area of the product, each with its own rules.
     *
     *     Stored as a single JSON object on the plan, so a new area or a new limit needs no migration: add a
     *     section here (like `studio`) or a field in a section, each with a default. A key nobody defined is
     *     rejected, so a typo made in the admin panel is not silently stored and ignored.
     */
    readonly PlanSettings: {
      readonly studio?: components["schemas"]["StudioPlanSettings"];
    };
    /** PlansRow */
    readonly PlansRow: {
      /**
       * Kind
       * @enum {string}
       */
      readonly kind: "core" | "caption";
      /** Description */
      readonly description: string | null;
      /** Scopes */
      readonly scopes: readonly string[];
      /** Allowed Models */
      readonly allowed_models: readonly string[];
      /** Balance Gift Amount Usdmicro */
      readonly balance_gift_amount_usdmicro: number | null;
      readonly settings: components["schemas"]["PlanSettings"];
      /** Meta */
      readonly meta: {
        readonly [key: string]: unknown;
      } | null;
      /** Is Recommended */
      readonly is_recommended: boolean;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
      /** Base Price Irr */
      readonly base_price_irr: number | null;
      /** Discounted Price Irr */
      readonly discounted_price_irr: number | null;
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /** Name */
      readonly name: string;
      /** Display Name */
      readonly display_name: string | null;
      /** Is Active */
      readonly is_active: boolean;
      /** Is Default */
      readonly is_default: boolean;
      /** Duration Days */
      readonly duration_days: number;
      /** Base Price Usdmicro */
      readonly base_price_usdmicro: number;
      /** Discounted Price Usdmicro */
      readonly discounted_price_usdmicro: number;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
    };
    /** ProvidersRow */
    readonly ProvidersRow: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /** Name */
      readonly name: string;
      /** Display Name */
      readonly display_name: string | null;
      /** Has Api Key */
      readonly has_api_key: boolean;
      readonly unavailable_reason:
        | components["schemas"]["AiRegistryProviderUnavailableReasonEnum"]
        | null;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
    };
    /** RoleRule */
    readonly RoleRule: {
      /** Role */
      readonly role: string;
      /**
       * When
       * @enum {string}
       */
      readonly when: "number" | "longest" | "last";
    };
    /**
     * RoleStyle
     * @description What a role changes about a word. A missing key changes nothing.
     */
    readonly "RoleStyle-Input": {
      /** Color */
      readonly color?: string | null;
      /** Scale */
      readonly scale?: number | null;
      /** Weight */
      readonly weight?: number | null;
      /** Italic */
      readonly italic?: boolean | null;
      /** Family */
      readonly family?: string | null;
      /** Uppercase */
      readonly uppercase?: boolean | null;
      /** Strokecolor */
      readonly strokeColor?: string | null;
      /** Strokewidth */
      readonly strokeWidth?: number | null;
    };
    readonly "RoleStyle-Output": {
      readonly [key: string]: unknown;
    };
    /**
     * SaveAdminCaptionPresetRequest
     * @description An admin preset: which users are offered it, and where in the list.
     */
    readonly SaveAdminCaptionPresetRequest: {
      /**
       * Name
       * @description Shown to the user.
       */
      readonly name: string;
      /** @description The look of the caption; every field is checked when it is saved. */
      readonly config: components["schemas"]["CaptionTemplate-Input"];
      /**
       * Schema Version
       * @description The version of the caption template format.
       * @default 1
       * @constant
       */
      readonly schema_version: 1;
      /**
       * Is Active
       * @description A hidden preset is no longer offered to users.
       * @default true
       */
      readonly is_active: boolean;
      /**
       * Sort Order
       * @description Lower comes first.
       * @default 0
       */
      readonly sort_order: number;
    };
    /** Selector */
    readonly Selector: {
      /**
       * Scope
       * @enum {string}
       */
      readonly scope: "page" | "line" | "word" | "char";
      /**
       * Roles
       * @description Empty means every role.
       */
      readonly roles: readonly string[];
      /**
       * States
       * @description Empty means every state; only words have one.
       */
      readonly states: readonly components["schemas"]["WordState"][];
      /**
       * Position
       * @enum {string}
       */
      readonly position: "any" | "first" | "last" | "odd" | "even";
    };
    /** SessionsRow */
    readonly SessionsRow: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /**
       * Expires At
       * Format: date-time
       */
      readonly expires_at: string;
      /** Revoked At */
      readonly revoked_at: string | null;
      /** Status */
      readonly status: string;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
    };
    /** Shadow */
    readonly Shadow: {
      /** Enabled */
      readonly enabled: boolean;
      /** Color */
      readonly color: string;
      /** Blur */
      readonly blur: number;
      /** Offsetx */
      readonly offsetX: number;
      /** Offsety */
      readonly offsetY: number;
      /** Opacity */
      readonly opacity: number;
    };
    /**
     * SmsTestRequest
     * @example {
     *       "phone_number": "+989123456789"
     *     }
     */
    readonly SmsTestRequest: {
      /**
       * Phone Number
       * @example +989123456789
       */
      readonly phone_number: string;
    };
    /** SmsTestResponse */
    readonly SmsTestResponse: {
      /**
       * Status
       * @default queued
       * @constant
       */
      readonly status: "queued";
    };
    /** StateStyle */
    readonly "StateStyle-Input": {
      /** Color */
      readonly color?: string | null;
      /** Opacity */
      readonly opacity?: number | null;
      /** Scale */
      readonly scale?: number | null;
      /** Strokecolor */
      readonly strokeColor?: string | null;
    };
    readonly "StateStyle-Output": {
      readonly [key: string]: unknown;
    };
    /** States */
    readonly "States-Input": {
      readonly upcoming: components["schemas"]["StateStyle-Input"];
      readonly active: components["schemas"]["StateStyle-Input"];
      readonly spoken: components["schemas"]["StateStyle-Input"];
      readonly previous?: components["schemas"]["StateStyle-Input"] | null;
    };
    readonly "States-Output": {
      readonly [key: string]: unknown;
    };
    /** Stroke */
    readonly Stroke: {
      /** Width */
      readonly width: number;
      /** Color */
      readonly color: string;
    };
    /**
     * StudioPlanSettings
     * @description What one subscription plan allows in the studio; a new limit is a new field with a default here.
     *
     *     Stored as one JSON object on the plan, so a new limit needs no migration. A key nobody defined is
     *     rejected, so a typo made in the admin panel is not silently stored and ignored.
     */
    readonly StudioPlanSettings: {
      /**
       * Caption Preset Limit
       * @description How many caption presets of their own a user on this plan can keep; 0 means no limit of the plan's own (nobody keeps more than 100).
       * @default 0
       */
      readonly caption_preset_limit: number;
      /**
       * Transcript Daily Limit
       * @description How many new subtitle transcripts a user on this plan can start in 24 hours; 0 means no limit. Every attempt that reaches the model counts, a failed one too; a transcript that is reused does not.
       * @default 20
       */
      readonly transcript_daily_limit: number;
      /**
       * Transcript Max Duration Seconds
       * @description How long, in seconds, the sound of one video or audio file may be for a user on this plan to ask for its subtitles; 0 means no limit. A longer file is refused, and the app does not offer it.
       * @default 600
       */
      readonly transcript_max_duration_seconds: number;
      /**
       * Transcript Daily Minutes Limit
       * @description How many minutes of sound a user on this plan can ask subtitles for in 24 hours, all files together; 0 means no limit. Like the count, a failed attempt uses its minutes too; a reused transcript does not.
       * @default 0
       */
      readonly transcript_daily_minutes_limit: number;
      /**
       * Transcript Monthly Minutes Limit
       * @description How many minutes of sound a user on this plan can ask subtitles for in 30 days, all files together; 0 means no limit.
       * @default 0
       */
      readonly transcript_monthly_minutes_limit: number;
    };
    /**
     * SubscriptionKind
     * @description The product a subscription is for; a user holds at most one live subscription of each kind.
     *
     *     `core` is the content-generation plan (images and videos, the wallet gift). `caption` is the monthly,
     *     renewable subtitle plan: it is bought and renewed on its own, so neither can replace the other.
     * @enum {string}
     */
    readonly SubscriptionKind: "core" | "caption";
    /** SubscriptionOperationRow */
    readonly SubscriptionOperationRow: {
      /** Operation */
      readonly operation: string;
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * Actor Uuid
       * Format: uuid
       */
      readonly actor_uuid: string;
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /** Completed */
      readonly completed: boolean;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
    };
    /** SubscriptionPlanResponse */
    readonly SubscriptionPlanResponse: {
      /**
       * @description Currency of the converted *_irr prices.
       * @default IRR
       */
      readonly currency: components["schemas"]["SupportedCurrency"];
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      readonly kind: components["schemas"]["SubscriptionKind"];
      /** Name */
      readonly name: string;
      /** Display Name */
      readonly display_name: string | null;
      /** Description */
      readonly description: string | null;
      /** Scopes */
      readonly scopes: readonly string[];
      /** Allowed Models */
      readonly allowed_models: readonly string[];
      /** Base Price Usdmicro */
      readonly base_price_usdmicro: number;
      /** Discounted Price Usdmicro */
      readonly discounted_price_usdmicro: number;
      /** Base Price Irr */
      readonly base_price_irr?: number | null;
      /** Discounted Price Irr */
      readonly discounted_price_irr?: number | null;
      /** Duration Days */
      readonly duration_days: number;
      /** Balance Gift Amount Usdmicro */
      readonly balance_gift_amount_usdmicro: number | null;
      readonly settings: components["schemas"]["PlanSettings"];
      /** Meta */
      readonly meta: {
        readonly [key: string]: unknown;
      } | null;
      /** Is Active */
      readonly is_active: boolean;
      /** Is Recommended */
      readonly is_recommended: boolean;
      /** Is Default */
      readonly is_default: boolean;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
    };
    /** SubscriptionsRow */
    readonly SubscriptionsRow: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * Kind
       * @enum {string}
       */
      readonly kind: "core" | "caption";
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /**
       * Plan Uuid
       * Format: uuid
       */
      readonly plan_uuid: string;
      /** Plan Name */
      readonly plan_name: string;
      /** Status */
      readonly status: string;
      /**
       * Started At
       * Format: date-time
       */
      readonly started_at: string;
      /**
       * Expires At
       * Format: date-time
       */
      readonly expires_at: string;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
    };
    /** SuperadminDeleteUserRequest */
    readonly SuperadminDeleteUserRequest: {
      /**
       * Phone Number
       * @example +989123456789
       */
      readonly phone_number: string;
    };
    /**
     * SupportedCurrency
     * @enum {string}
     */
    readonly SupportedCurrency: "IRR";
    /** TasksRow */
    readonly TasksRow: {
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /** Task Type */
      readonly task_type: string;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
    };
    /** Text */
    readonly Text: {
      /** Uppercase */
      readonly uppercase: boolean;
      /**
       * Align
       * @enum {string}
       */
      readonly align: "center" | "left" | "right";
      /** Lineheight */
      readonly lineHeight: number;
      /** Letterspacing */
      readonly letterSpacing: number;
    };
    /**
     * TokenRatesSchema
     * @description `long_context` replaces every rate when the prompt is above `long_context_above` tokens; set both or
     *     neither.
     */
    readonly TokenRatesSchema: {
      /** Input */
      readonly input: number;
      /** Output */
      readonly output: number;
      /** Cache Read */
      readonly cache_read?: number | null;
      /** Cache Creation */
      readonly cache_creation?: number | null;
      /** Long Context Above */
      readonly long_context_above?: number | null;
      readonly long_context?: components["schemas"]["TokenTierSchema"] | null;
    };
    /**
     * TokenTierSchema
     * @description usdmicro per 1M tokens; a null cache rate bills cache tokens at the input rate.
     */
    readonly TokenTierSchema: {
      /** Input */
      readonly input: number;
      /** Output */
      readonly output: number;
      /** Cache Read */
      readonly cache_read?: number | null;
      /** Cache Creation */
      readonly cache_creation?: number | null;
    };
    /** TokensRow */
    readonly TokensRow: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /** Name */
      readonly name: string;
      /** Scopes */
      readonly scopes: readonly string[];
      /**
       * Expires At
       * Format: date-time
       */
      readonly expires_at: string;
      /** Revoked At */
      readonly revoked_at: string | null;
      /** Status */
      readonly status: string;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
    };
    /** TopupTierSchema */
    readonly TopupTierSchema: {
      /** From Amount Usdmicro */
      readonly from_amount_usdmicro: number;
      /** Discount Percent */
      readonly discount_percent: number;
    };
    /** TransactionsRow */
    readonly TransactionsRow: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * Wallet Uuid
       * Format: uuid
       */
      readonly wallet_uuid: string;
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /** Type */
      readonly type: string;
      /** Source */
      readonly source: string;
      /** Amount Usdmicro */
      readonly amount_usdmicro: number | null;
      /** Balance Before */
      readonly balance_before: number | null;
      /** Balance After */
      readonly balance_after: number | null;
      /** Performed By Admin Uuid */
      readonly performed_by_admin_uuid: string | null;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
    };
    /** UpdateSubscriptionPlanRequest */
    readonly UpdateSubscriptionPlanRequest: {
      /** Name */
      readonly name?: string | null;
      /** Display Name */
      readonly display_name?: string | null;
      /** Description */
      readonly description?: string | null;
      /** Scopes */
      readonly scopes?: readonly string[] | null;
      /** Allowed Models */
      readonly allowed_models?: readonly string[] | null;
      /** Base Price Usdmicro */
      readonly base_price_usdmicro?: number | null;
      /** Discounted Price Usdmicro */
      readonly discounted_price_usdmicro?: number | null;
      /** Duration Days */
      readonly duration_days?: number | null;
      /** Balance Gift Amount Usdmicro */
      readonly balance_gift_amount_usdmicro?: number | null;
      readonly settings?: components["schemas"]["PlanSettings"] | null;
      /** Meta */
      readonly meta?: {
        readonly [key: string]: unknown;
      } | null;
      /** Is Active */
      readonly is_active?: boolean | null;
      /** Is Recommended */
      readonly is_recommended?: boolean | null;
      /** Is Default */
      readonly is_default?: boolean | null;
    };
    /** UpdateTopupPolicyRequest */
    readonly UpdateTopupPolicyRequest: {
      /** Profit Percent */
      readonly profit_percent: number;
      /** Min Amount Usdmicro */
      readonly min_amount_usdmicro: number;
      /** Max Amount Usdmicro */
      readonly max_amount_usdmicro: number;
      /** Tiers */
      readonly tiers: readonly components["schemas"]["TopupTierSchema"][];
    };
    /** UserSubscriptionResponse */
    readonly UserSubscriptionResponse: {
      /** Uuid */
      readonly uuid: string | null;
      readonly plan: components["schemas"]["SubscriptionPlanResponse"];
      /**
       * Started At
       * Format: date-time
       */
      readonly started_at: string;
      /** Expires At */
      readonly expires_at: string | null;
      /**
       * Is Default Plan
       * @default false
       */
      readonly is_default_plan: boolean;
    };
    /** UsersRow */
    readonly UsersRow: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /** Email */
      readonly email: string | null;
      /** Phone Number */
      readonly phone_number: string;
      /** Name */
      readonly name: string | null;
      /** Is Active */
      readonly is_active: boolean;
      /** Is Verified */
      readonly is_verified: boolean;
      /** Scopes */
      readonly scopes: readonly string[];
      /** Default Wallet Uuid */
      readonly default_wallet_uuid: string | null;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
    };
    /** ValidationError */
    readonly ValidationError: {
      /** Location */
      readonly loc: readonly (string | number)[];
      /** Message */
      readonly msg: string;
      /** Error Type */
      readonly type: string;
      /** Input */
      readonly input?: unknown;
      /** Context */
      readonly ctx?: Record<string, never>;
    };
    /**
     * WalletOperationSourceEnum
     * @description Stable namespaces used in wallet transaction idempotency keys.
     * @enum {string}
     */
    readonly WalletOperationSourceEnum:
      | "admin"
      | "ai_gateway_request"
      | "ai_task_message"
      | "llm_gateway_request"
      | "subscription";
    /** WalletTransactionResponse */
    readonly WalletTransactionResponse: {
      /**
       * Transaction Uuid
       * Format: uuid
       */
      readonly transaction_uuid: string;
      readonly type: components["schemas"]["WalletTransactionTypeEnum"];
      /** Amount Usdmicro */
      readonly amount_usdmicro: number;
      /** Balance Before */
      readonly balance_before: number;
      /** Balance After */
      readonly balance_after: number;
      /** Meta */
      readonly meta: {
        readonly [key: string]: unknown;
      };
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
    };
    /**
     * WalletTransactionTypeEnum
     * @enum {string}
     */
    readonly WalletTransactionTypeEnum: "DEPOSIT" | "WITHDRAW" | "REFUND";
    /** WalletsRow */
    readonly WalletsRow: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * User Uuid
       * Format: uuid
       */
      readonly user_uuid: string;
      /** Name */
      readonly name: string;
      /** Balance Usdmicro */
      readonly balance_usdmicro: number;
      /** Is Active */
      readonly is_active: boolean;
      /** Is Locked */
      readonly is_locked: boolean;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
    };
    /**
     * WordState
     * @enum {string}
     */
    readonly WordState: "upcoming" | "active" | "spoken";
    /** AccessTokenResponse */
    readonly AccessTokenResponse: {
      /** Access Token */
      readonly access_token: string;
      /**
       * Token Type
       * @default bearer
       * @constant
       */
      readonly token_type: "bearer";
      /** Expires In */
      readonly expires_in: number;
    };
    /**
     * AiRegistryModeResponse
     * @description One mode of a model as a client sees it.
     */
    readonly AiRegistryModeResponse: {
      /**
       * Value
       * @description The mode the client sends back to select it, when the model declares one.
       */
      readonly value: string | null;
      /**
       * Provider Uuid
       * @description The provider currently serving the mode, if any.
       */
      readonly provider_uuid: string | null;
      /**
       * Config Schema
       * @description JSON Schema of the generation parameters this mode accepts; absent when no provider serves it.
       */
      readonly config_schema: {
        readonly [key: string]: unknown;
      } | null;
    };
    /**
     * AiRegistryModelSummary
     * @description Summary representation of a registered AI model for catalog browsing.
     */
    readonly AiRegistryModelSummary: {
      /**
       * Uuid
       * Format: uuid
       * @description Unique identifier of the AI model.
       * @example b3f2e1a0-1234-4567-89ab-cdef01234567
       */
      readonly uuid: string;
      /** @description The author or organization providing this model (e.g. BLACK_FOREST_LABS, MIDJOURNEY). */
      readonly model_owner: components["schemas"]["AiRegistryModelOwnerEnum"];
      /**
       * Name
       * @description Canonical technical name of the model.
       * @example flux-1-schnell
       */
      readonly name: string;
      /**
       * Display Name
       * @description Human-friendly display name for user interfaces.
       * @example FLUX.1 Schnell
       */
      readonly display_name?: string | null;
      /**
       * Description
       * @description Detailed description of model capabilities and qualities.
       */
      readonly description?: string | null;
      /**
       * Icon Url
       * @description URL pointing to the model's visual icon or thumbnail.
       */
      readonly icon_url?: string | null;
      /**
       * Tags
       * @description Categorization and feature tags (e.g. photorealism, fast, anime).
       */
      readonly tags?: readonly string[];
      /**
       * Supported Inputs
       * @description Modalities accepted as input (e.g. TEXT, IMAGE).
       */
      readonly supported_inputs: readonly components["schemas"]["AiRegistryModelSupportedTypesEnum"][];
      /**
       * Supported Outputs
       * @description Modalities produced as output (e.g. IMAGE, VIDEO).
       */
      readonly supported_outputs: readonly components["schemas"]["AiRegistryModelSupportedTypesEnum"][];
      /**
       * Min Cost
       * @description Minimum base credits required to invoke this model.
       */
      readonly min_cost?: number | null;
      /**
       * Max Cost
       * @description Maximum estimated credits for complex generation modes.
       */
      readonly max_cost?: number | null;
    };
    /**
     * AiTaskListResponse
     * @description Paginated collection envelope for AI tasks.
     */
    readonly AiTaskListResponse: {
      /**
       * Items
       * @description List of AI task conversation summaries.
       */
      readonly items: readonly components["schemas"]["AiTaskResponse"][];
      /**
       * Has Next
       * @description True if additional pages are available beyond the current offset.
       */
      readonly has_next: boolean;
    };
    /**
     * AiTaskResponse
     * @description Full representation of an AI task conversation container including its message history.
     */
    readonly AiTaskResponse: {
      /**
       * Uuid
       * Format: uuid
       * @description Unique identifier of the task conversation.
       */
      readonly uuid: string;
      /** @description Modality of the task (e.g. IMAGE, VIDEO, TEXT). */
      readonly task_type: components["schemas"]["AiTaskTypeEnum"];
      /**
       * Created At
       * Format: date-time
       * @description RFC 3339 timestamp when this task was initiated.
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       * @description RFC 3339 timestamp of the most recent message update.
       */
      readonly updated_at: string;
      /**
       * Messages
       * @description Chronological sequence of user commands and AI generation outputs.
       */
      readonly messages: readonly components["schemas"]["AiTaskMessageResponse"][];
    };
    /** ApiTokenListResponse */
    readonly ApiTokenListResponse: {
      /** Items */
      readonly items: readonly components["schemas"]["ApiTokenResponse"][];
      /** Has Next */
      readonly has_next: boolean;
    };
    /** ApiTokenResponse */
    readonly ApiTokenResponse: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /** Name */
      readonly name: string;
      /** Scopes */
      readonly scopes: readonly components["schemas"]["MachineScope"][];
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Expires At
       * Format: date-time
       */
      readonly expires_at: string;
      /** Revoked At */
      readonly revoked_at: string | null;
      /** Spend Limit Usdmicro */
      readonly spend_limit_usdmicro?: number | null;
      /**
       * Spent Usdmicro
       * @default 0
       */
      readonly spent_usdmicro: number;
      /** Daily Limit Usdmicro */
      readonly daily_limit_usdmicro?: number | null;
      /** Monthly Limit Usdmicro */
      readonly monthly_limit_usdmicro?: number | null;
      /** Key Last4 */
      readonly key_last4?: string | null;
      /** Last Used At */
      readonly last_used_at?: string | null;
    };
    /** AuthStartRequest */
    readonly AuthStartRequest: {
      /**
       * Phone Number
       * @example +989123456789
       */
      readonly phone_number: string;
    };
    readonly AuthStartResponse:
      | components["schemas"]["PasswordStepResponse"]
      | components["schemas"]["RegistrationStepResponse"];
    /** Body_file_manager_replace_file */
    readonly Body_file_manager_replace_file: {
      /** File */
      readonly file?: string | null;
    };
    /** Body_file_manager_simple_upload */
    readonly Body_file_manager_simple_upload: {
      /** File */
      readonly file?: string | null;
    };
    /** Body_studio_studio_simple_upload */
    readonly Body_studio_studio_simple_upload: {
      /** File */
      readonly file?: string | null;
    };
    /** ChallengeResponse */
    readonly ChallengeResponse: {
      /**
       * Challenge Id
       * Format: uuid
       */
      readonly challenge_id: string;
      /**
       * Expires At
       * Format: date-time
       */
      readonly expires_at: string;
      /**
       * Resend Available At
       * Format: date-time
       */
      readonly resend_available_at: string;
    };
    /** CleanWordsRequest */
    readonly CleanWordsRequest: {
      /**
       * Words
       * @description The words of the caption, in any order.
       */
      readonly words: readonly components["schemas"]["RawWordRequest"][];
      /**
       * Min Word Ms
       * @description The shortest a word may be shown.
       * @default 50
       */
      readonly min_word_ms: number;
    };
    /** CleanWordsResponse */
    readonly CleanWordsResponse: {
      /**
       * Words
       * @description The cleaned words, in the order they start.
       */
      readonly words: readonly components["schemas"]["TimedWordResponse"][];
    };
    /** CopyCaptionPresetRequest */
    readonly CopyCaptionPresetRequest: {
      /**
       * Name
       * @description The copy's name; the original's when left out.
       */
      readonly name?: string | null;
    };
    /**
     * CreateApiTokenRequest
     * @example {
     *       "expires_in_days": 30,
     *       "name": "AI worker",
     *       "scopes": [
     *         "ai_task:read",
     *         "ai_task:write"
     *       ]
     *     }
     */
    readonly CreateApiTokenRequest: {
      /** Name */
      readonly name: string;
      /** Scopes */
      readonly scopes: readonly components["schemas"]["MachineScope"][];
      /**
       * Expires In Days
       * @default 30
       */
      readonly expires_in_days: number;
      /** Spend Limit Usdmicro */
      readonly spend_limit_usdmicro?: number | null;
      /** Daily Limit Usdmicro */
      readonly daily_limit_usdmicro?: number | null;
      /** Monthly Limit Usdmicro */
      readonly monthly_limit_usdmicro?: number | null;
    };
    /** CreateDesignRequest */
    readonly CreateDesignRequest: {
      /** Title */
      readonly title: string;
      /**
       * Width
       * @description Canvas width in pixels.
       */
      readonly width: number;
      /**
       * Height
       * @description Canvas height in pixels.
       */
      readonly height: number;
    };
    /** CreatedApiTokenResponse */
    readonly CreatedApiTokenResponse: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /** Name */
      readonly name: string;
      /** Scopes */
      readonly scopes: readonly components["schemas"]["MachineScope"][];
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Expires At
       * Format: date-time
       */
      readonly expires_at: string;
      /** Revoked At */
      readonly revoked_at: string | null;
      /** Spend Limit Usdmicro */
      readonly spend_limit_usdmicro?: number | null;
      /**
       * Spent Usdmicro
       * @default 0
       */
      readonly spent_usdmicro: number;
      /** Daily Limit Usdmicro */
      readonly daily_limit_usdmicro?: number | null;
      /** Monthly Limit Usdmicro */
      readonly monthly_limit_usdmicro?: number | null;
      /** Key Last4 */
      readonly key_last4?: string | null;
      /** Last Used At */
      readonly last_used_at?: string | null;
      /** Token */
      readonly token: string;
      /**
       * Token Type
       * @default bearer
       * @constant
       */
      readonly token_type: "bearer";
    };
    /** CsrfResponse */
    readonly CsrfResponse: {
      /** Csrf Token */
      readonly csrf_token: string;
    };
    /** DesignListResponse */
    readonly DesignListResponse: {
      /**
       * Items
       * @description The most recently changed first, without documents.
       */
      readonly items: readonly components["schemas"]["DesignSummaryResponse"][];
      /** Has Next */
      readonly has_next: boolean;
    };
    /** DesignResponse */
    readonly DesignResponse: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /** Title */
      readonly title: string;
      /** Width */
      readonly width: number;
      /** Height */
      readonly height: number;
      /**
       * Document
       * @description What is on the canvas, in the frontend's own format.
       */
      readonly document: {
        readonly [key: string]: unknown;
      };
      /** Schema Version */
      readonly schema_version: number;
      /** Revision */
      readonly revision: number;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
      /**
       * Expire At
       * Format: date-time
       * @description When the design ends and is removed; saving never moves it. Local copies go with it.
       */
      readonly expire_at: string;
    };
    /** DesignSummaryResponse */
    readonly DesignSummaryResponse: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /** Title */
      readonly title: string;
      /** Width */
      readonly width: number;
      /** Height */
      readonly height: number;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
      /**
       * Expire At
       * Format: date-time
       * @description When the design ends and is removed.
       */
      readonly expire_at: string;
    };
    /** DictionaryPairRequest */
    readonly DictionaryPairRequest: {
      /**
       * Heard
       * @description What the recognizer wrote.
       */
      readonly heard: string;
      /**
       * Preferred
       * @description What the user wants it to be.
       */
      readonly preferred: string;
    };
    /** DictionaryResponse */
    readonly DictionaryResponse: {
      /**
       * Terms
       * @description The user's terms, newest first.
       */
      readonly terms: readonly components["schemas"]["DictionaryTermResponse"][];
      /**
       * Limit
       * @description How many terms one user may keep.
       */
      readonly limit: number;
    };
    /** DictionaryTermResponse */
    readonly DictionaryTermResponse: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /** Preferred */
      readonly preferred: string;
      /** Variants */
      readonly variants: readonly string[];
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
    };
    /**
     * EstimateTaskCostRequest
     * @description Input payload to estimate the cost of an AI generation configuration.
     */
    readonly EstimateTaskCostRequest: {
      /**
       * Ai Model Uuid
       * Format: uuid
       * @description The unique identifier (UUID) of the target AI model registered in the system.
       * @example b3f2e1a0-1234-4567-89ab-cdef01234567
       */
      readonly ai_model_uuid: string;
      /**
       * @description The modality or task type for generation (e.g. IMAGE, VIDEO, TEXT).
       * @example IMAGE
       */
      readonly task_type: components["schemas"]["AiTaskTypeEnum"];
      /**
       * Ai Model Config
       * @description Model-specific configuration parameters to price.
       * @example {
       *       "aspect_ratio": "16:9",
       *       "duration": 5,
       *       "resolution": "720p"
       *     }
       */
      readonly ai_model_config?: {
        readonly [key: string]: unknown;
      };
    };
    /**
     * EstimateTaskCostResponse
     * @description Estimated pre-execution cost in usdmicro for the requested configuration.
     */
    readonly EstimateTaskCostResponse: {
      /**
       * Estimated Cost Usdmicro
       * @description Estimated cost in usdmicro (1,000,000 usdmicro = 1 USD).
       */
      readonly estimated_cost_usdmicro: number;
    };
    /** FileManagerMediaMetadataResponse */
    readonly FileManagerMediaMetadataResponse: {
      /**
       * Kind
       * @enum {string}
       */
      readonly kind: "image" | "video" | "audio";
      /** Width */
      readonly width?: number | null;
      /** Height */
      readonly height?: number | null;
      /** Duration Seconds */
      readonly duration_seconds?: number | null;
      /** Has Audio */
      readonly has_audio?: boolean | null;
    };
    /** FileManagerMultipartCompleteRequest */
    readonly FileManagerMultipartCompleteRequest: {
      /** Upload Id */
      readonly upload_id: string;
      /** Object Name */
      readonly object_name: string;
      /**
       * File Uuid
       * Format: uuid
       */
      readonly file_uuid: string;
      /** File Name */
      readonly file_name: string;
      /** File Size */
      readonly file_size: number;
      /** Content Type */
      readonly content_type: string;
      /** Meta */
      readonly meta?: {
        readonly [key: string]: unknown;
      };
      /** Parts */
      readonly parts: readonly components["schemas"]["FileManagerMultipartCompletedPart"][];
    };
    /** FileManagerMultipartCompletedPart */
    readonly FileManagerMultipartCompletedPart: {
      /** Part Number */
      readonly part_number: number;
      /** Etag */
      readonly etag: string;
    };
    /** FileManagerMultipartInitiateRequest */
    readonly FileManagerMultipartInitiateRequest: {
      /** File Name */
      readonly file_name: string;
      /** File Size */
      readonly file_size: number;
      /** Content Type */
      readonly content_type: string;
      /** Meta */
      readonly meta?: {
        readonly [key: string]: unknown;
      };
    };
    /** FileManagerMultipartInitiateResponse */
    readonly FileManagerMultipartInitiateResponse: {
      /** Upload Id */
      readonly upload_id: string;
      /** Object Name */
      readonly object_name: string;
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /** Chunk Size */
      readonly chunk_size: number;
      /** Parts Count */
      readonly parts_count: number;
    };
    /** FileManagerMultipartPresignPartRequest */
    readonly FileManagerMultipartPresignPartRequest: {
      /** Upload Id */
      readonly upload_id: string;
      /** Object Name */
      readonly object_name: string;
      /** Part Number */
      readonly part_number: number;
    };
    /** FileManagerMultipartPresignPartResponse */
    readonly FileManagerMultipartPresignPartResponse: {
      /** Presigned Url */
      readonly presigned_url: string;
      /** Part Number */
      readonly part_number: number;
      /**
       * Expire At
       * Format: date-time
       */
      readonly expire_at: string;
    };
    /** FileManagerPresignedUrlsListResponse */
    readonly FileManagerPresignedUrlsListResponse: {
      /** Files */
      readonly files: readonly components["schemas"]["FileManagerPresignedUrlsResponse"][];
    };
    /** FileManagerPresignedUrlsRequest */
    readonly FileManagerPresignedUrlsRequest: {
      /** File Uuids */
      readonly file_uuids: readonly string[];
    };
    /** FileManagerUploadFileResponse */
    readonly FileManagerUploadFileResponse: {
      /** File Name */
      readonly file_name: string;
      /** File Size */
      readonly file_size: number;
      /** Content Type */
      readonly content_type: string;
      readonly media_metadata?:
        | components["schemas"]["FileManagerMediaMetadataResponse"]
        | null;
      /**
       * Is Public
       * @default true
       */
      readonly is_public: boolean;
      /** Meta */
      readonly meta?: {
        readonly [key: string]: unknown;
      };
      /** Created At */
      readonly created_at?: string | null;
      /** Updated At */
      readonly updated_at?: string | null;
      /** Expire At */
      readonly expire_at?: string | null;
      /** Uuid */
      readonly uuid?: string | null;
    };
    /** FileManagerUserFilesResponse */
    readonly FileManagerUserFilesResponse: {
      /** Files */
      readonly files: readonly components["schemas"]["FileManagerUploadFileResponse"][];
      /** Has Next */
      readonly has_next: boolean;
    };
    /**
     * GenerateTaskRequest
     * @description Input payload to create or append to an AI generation task.
     */
    readonly GenerateTaskRequest: {
      /**
       * Ai Model Uuid
       * Format: uuid
       * @description The unique identifier (UUID) of the target AI model registered in the system.
       * @example b3f2e1a0-1234-4567-89ab-cdef01234567
       */
      readonly ai_model_uuid: string;
      /**
       * @description The modality or task type for generation (e.g. IMAGE, VIDEO, TEXT).
       * @example IMAGE
       */
      readonly task_type: components["schemas"]["AiTaskTypeEnum"];
      /**
       * Ai Model Config
       * @description Model-specific configuration parameters matching the target model's input schema (e.g. prompt, aspect_ratio, negative_prompt, steps).
       * @example {
       *       "aspect_ratio": "16:9",
       *       "prompt": "A modern architectural villa at dusk"
       *     }
       */
      readonly ai_model_config: {
        readonly [key: string]: unknown;
      };
      /**
       * Task Uuid
       * @description Optional client-supplied conversation UUID. If provided, appends to the existing task conversation or provides an idempotent reference key.
       * @example c5e4d3c2-b1a0-9876-5432-10fedcba9876
       */
      readonly task_uuid?: string | null;
    };
    /** GetWalletResponse */
    readonly GetWalletResponse: {
      /**
       * Wallet Uuid
       * Format: uuid
       */
      readonly wallet_uuid: string;
      /**
       * Owner User Uuid
       * Format: uuid
       */
      readonly owner_user_uuid: string;
      /** Name */
      readonly name: string;
      /** Balance Usdmicro */
      readonly balance_usdmicro: number;
      /** Is Active */
      readonly is_active: boolean;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
    };
    /**
     * HighlightDensity
     * @description How much of a caption may be drawn in the key style.
     * @enum {string}
     */
    readonly HighlightDensity: "low" | "medium" | "high";
    /** HighlightWordRequest */
    readonly HighlightWordRequest: {
      /** Text */
      readonly text: string;
      /**
       * Start Ms
       * @description Where the word starts, in milliseconds.
       */
      readonly start_ms: number;
      /**
       * End Ms
       * @description Where the word ends; not before it starts.
       */
      readonly end_ms: number;
      /**
       * Suggested Emoji
       * @description The word's `emoji` from its transcript, while its text is unchanged.
       */
      readonly suggested_emoji?: string | null;
    };
    /** HighlightWordsRequest */
    readonly HighlightWordsRequest: {
      /**
       * Words
       * @description The words of the caption, in the order spoken.
       */
      readonly words: readonly components["schemas"]["HighlightWordRequest"][];
      /**
       * @description How many words may be key words: low, medium or high.
       * @default medium
       */
      readonly density: components["schemas"]["HighlightDensity"];
      /**
       * Pause Ms
       * @description A pause this long ends a sentence without punctuation.
       * @default 700
       */
      readonly pause_ms: number;
      /**
       * Emojis
       * @description Whether to also pick words that get an emoji.
       * @default true
       */
      readonly emojis: boolean;
    };
    /** HighlightWordsResponse */
    readonly HighlightWordsResponse: {
      /**
       * Key Indices
       * @description The positions in `words` of the key words, in order; may be empty.
       */
      readonly key_indices: readonly number[];
      /**
       * Emojis
       * @description The words that get an emoji, in order; empty when not asked for or nothing fits.
       */
      readonly emojis: readonly components["schemas"]["WordEmojiResponse"][];
    };
    /** ImportDictionaryRequest */
    readonly ImportDictionaryRequest: {
      /**
       * Pairs
       * @description Pairs of heard and preferred spelling.
       */
      readonly pairs: readonly components["schemas"]["DictionaryPairRequest"][];
    };
    readonly "JsonArray-Input": readonly unknown[];
    readonly "JsonArray-Output": readonly unknown[];
    readonly "JsonObject-Input": {
      readonly [key: string]: unknown;
    };
    readonly "JsonObject-Output": {
      readonly [key: string]: unknown;
    };
    readonly "JsonValue-Input":
      | components["schemas"]["JsonObject-Input"]
      | components["schemas"]["JsonArray-Input"]
      | string
      | number
      | boolean
      | null;
    readonly "JsonValue-Output":
      | components["schemas"]["JsonObject-Output"]
      | components["schemas"]["JsonArray-Output"]
      | string
      | number
      | boolean
      | null;
    /** LlmKeyUsageSchema */
    readonly LlmKeyUsageSchema: {
      /**
       * Token Uuid
       * Format: uuid
       */
      readonly token_uuid: string;
      /** Today Usdmicro */
      readonly today_usdmicro: number;
      /** Month Usdmicro */
      readonly month_usdmicro: number;
    };
    /** LlmPublicModelResponse */
    readonly LlmPublicModelResponse: {
      /** Name */
      readonly name: string;
      /** Display Name */
      readonly display_name: string | null;
      /** Protocols */
      readonly protocols: readonly components["schemas"]["LlmProtocolEnum"][];
      readonly customer_pricing: components["schemas"]["TokenRatesSchema"];
      /** Failover Available */
      readonly failover_available: boolean;
      /** Supports Prompt Cache */
      readonly supports_prompt_cache: boolean;
    };
    /** LlmRequestLogListResponse */
    readonly LlmRequestLogListResponse: {
      /** Items */
      readonly items: readonly components["schemas"]["LlmRequestLogResponse"][];
      /** Has Next */
      readonly has_next: boolean;
    };
    /** LlmRequestLogResponse */
    readonly LlmRequestLogResponse: {
      /**
       * Generation Uuid
       * Format: uuid
       */
      readonly generation_uuid: string;
      /** Token Uuid */
      readonly token_uuid: string | null;
      /** Model Name */
      readonly model_name: string;
      readonly status: components["schemas"]["LlmRequestStatusEnum"];
      /** Input Tokens */
      readonly input_tokens: number | null;
      /** Output Tokens */
      readonly output_tokens: number | null;
      /** Cache Read Tokens */
      readonly cache_read_tokens: number | null;
      /** Cache Creation Tokens */
      readonly cache_creation_tokens: number | null;
      /** Cost Usdmicro */
      readonly cost_usdmicro: number | null;
      /** Settled Amount Usdmicro */
      readonly settled_amount_usdmicro: number | null;
      /** Release Reason */
      readonly release_reason: string | null;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
    };
    /**
     * LlmRequestStatusEnum
     * @enum {string}
     */
    readonly LlmRequestStatusEnum: "RESERVED" | "SETTLED" | "RELEASED";
    /** LlmUserDailyUsagePointResponse */
    readonly LlmUserDailyUsagePointResponse: {
      /** Date */
      readonly date: string;
      /** Requests */
      readonly requests: number;
      /** Settled */
      readonly settled: number;
      /** Released */
      readonly released: number;
      /** Charged Usdmicro */
      readonly charged_usdmicro: number;
    };
    /** LlmUserDailyUsageResponse */
    readonly LlmUserDailyUsageResponse: {
      /** Days */
      readonly days: number;
      /** Total Requests */
      readonly total_requests: number;
      /** Total Settled */
      readonly total_settled: number;
      /** Total Released */
      readonly total_released: number;
      /** Total Charged Usdmicro */
      readonly total_charged_usdmicro: number;
      /** Daily */
      readonly daily: readonly components["schemas"]["LlmUserDailyUsagePointResponse"][];
      /** By Model */
      readonly by_model: readonly components["schemas"]["LlmUserModelUsageResponse"][];
    };
    /** LlmUserModelUsageResponse */
    readonly LlmUserModelUsageResponse: {
      /** Model Name */
      readonly model_name: string;
      /** Requests */
      readonly requests: number;
      /** Charged Usdmicro */
      readonly charged_usdmicro: number;
    };
    /**
     * LoginRequest
     * @example {
     *       "password": "example-password-only",
     *       "phone_number": "+989123456789"
     *     }
     */
    readonly LoginRequest: {
      /**
       * Phone Number
       * @example +989123456789
       */
      readonly phone_number: string;
      /**
       * Password
       * Format: password
       */
      readonly password: string;
    };
    /**
     * MachineScope
     * @enum {string}
     */
    readonly MachineScope:
      | "ai_registry:read"
      | "ai_task:read"
      | "ai_task:write"
      | "file_manager:read"
      | "file_manager:write"
      | "llm_gateway:write"
      | "studio:read"
      | "studio:write";
    /**
     * PasswordChangeRequest
     * @example {
     *       "current_password": "example-password-only",
     *       "new_password": "new-example-password-only"
     *     }
     */
    readonly PasswordChangeRequest: {
      /**
       * Current Password
       * Format: password
       */
      readonly current_password: string;
      /**
       * New Password
       * Format: password
       */
      readonly new_password: string;
    };
    /**
     * PasswordResetChallengeRequest
     * @example {
     *       "phone_number": "+989123456789"
     *     }
     */
    readonly PasswordResetChallengeRequest: {
      /**
       * Phone Number
       * @example +989123456789
       */
      readonly phone_number: string;
    };
    /**
     * PasswordResetRequest
     * @example {
     *       "challenge_id": "11111111-1111-4111-8111-111111111111",
     *       "new_password": "new-example-password-only",
     *       "otp_code": "123456"
     *     }
     */
    readonly PasswordResetRequest: {
      /**
       * Challenge Id
       * Format: uuid
       */
      readonly challenge_id: string;
      /** Otp Code */
      readonly otp_code: string;
      /**
       * New Password
       * Format: password
       */
      readonly new_password: string;
    };
    /** PasswordStepResponse */
    readonly PasswordStepResponse: {
      /**
       * @description discriminator enum property added by openapi-typescript
       * @enum {string}
       */
      readonly next_step: "password";
    };
    /** PaymentDetailsResponse */
    readonly PaymentDetailsResponse: {
      /**
       * Id
       * Format: uuid
       */
      readonly id: string;
      readonly currency: components["schemas"]["SupportedCurrency"];
      /** Base Amount Usdmicro */
      readonly base_amount_usdmicro: string;
      /** Tax Amount Usdmicro */
      readonly tax_amount_usdmicro: string;
      /** Total Amount Usdmicro */
      readonly total_amount_usdmicro: string;
      /** Base Amount */
      readonly base_amount: string;
      /** Tax Amount */
      readonly tax_amount: string;
      /** Total Amount */
      readonly total_amount: string;
    };
    /**
     * PaymentExecutionStatus
     * @enum {string}
     */
    readonly PaymentExecutionStatus:
      | "PENDING"
      | "SUCCEEDED"
      | "FAILED"
      | "EXPIRED";
    /** PaymentHistoryItemResponse */
    readonly PaymentHistoryItemResponse: {
      readonly payment: components["schemas"]["PaymentResponse"];
      /** Target Type */
      readonly target_type: string;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
    };
    /** PaymentListResponse */
    readonly PaymentListResponse: {
      /** Items */
      readonly items: readonly components["schemas"]["PaymentHistoryItemResponse"][];
      /** Has Next */
      readonly has_next: boolean;
    };
    /** PaymentResponse */
    readonly PaymentResponse: {
      /**
       * Id
       * Format: uuid
       */
      readonly id: string;
      /**
       * Execution Uuid
       * Format: uuid
       */
      readonly execution_uuid: string;
      readonly status: components["schemas"]["PaymentExecutionStatus"];
      readonly financial_status: components["schemas"]["PaymentFinancialStatus"];
      readonly fulfillment_status: components["schemas"]["PaymentFulfillmentStatus"];
      readonly currency: components["schemas"]["SupportedCurrency"];
      /** Amount */
      readonly amount: string;
      /** Payment Url */
      readonly payment_url: string | null;
      /** Requires Review */
      readonly requires_review: boolean;
    };
    /** PublicExchangeRateResponse */
    readonly PublicExchangeRateResponse: {
      readonly from_currency: components["schemas"]["CurrencyUnitEnum"];
      readonly to_currency: components["schemas"]["CurrencyUnitEnum"];
      /** Value */
      readonly value: string;
      /** Irr Per Usd */
      readonly irr_per_usd: number;
      /**
       * Date
       * Format: date-time
       */
      readonly date: string;
    };
    /**
     * RawWordRequest
     * @description A word as an app has it, even a broken one: cleaning it is what the endpoint is for.
     */
    readonly RawWordRequest: {
      /** Text */
      readonly text: string;
      /**
       * Start Ms
       * @description Where the word starts, in milliseconds.
       */
      readonly start_ms: number;
      /**
       * End Ms
       * @description Where the word ends; may be wrong, it is repaired.
       */
      readonly end_ms: number;
      /**
       * Emphasis
       * @description Marked as a key word.
       */
      readonly emphasis?: boolean | null;
      /**
       * Role
       * @description The role it is drawn in.
       */
      readonly role?: string | null;
      /**
       * Emoji
       * @description An emoji shown over the word.
       */
      readonly emoji?: string | null;
    };
    /**
     * RegistrationChallengeRequest
     * @example {
     *       "phone_number": "+989123456789"
     *     }
     */
    readonly RegistrationChallengeRequest: {
      /**
       * Phone Number
       * @example +989123456789
       */
      readonly phone_number: string;
    };
    /**
     * RegistrationRequest
     * @example {
     *       "challenge_id": "11111111-1111-4111-8111-111111111111",
     *       "otp_code": "123456",
     *       "password": "example-password-only"
     *     }
     */
    readonly RegistrationRequest: {
      /**
       * Challenge Id
       * Format: uuid
       */
      readonly challenge_id: string;
      /** Otp Code */
      readonly otp_code: string;
      /**
       * Password
       * Format: password
       */
      readonly password: string;
    };
    /** RegistrationStepResponse */
    readonly RegistrationStepResponse: {
      /**
       * Challenge Id
       * Format: uuid
       */
      readonly challenge_id: string;
      /**
       * Expires At
       * Format: date-time
       */
      readonly expires_at: string;
      /**
       * Resend Available At
       * Format: date-time
       */
      readonly resend_available_at: string;
      /**
       * @description discriminator enum property added by openapi-typescript
       * @enum {string}
       */
      readonly next_step: "registration";
    };
    /** RequestTranscriptRequest */
    readonly RequestTranscriptRequest: {
      /**
       * File Uuid
       * Format: uuid
       * @description A video or recording the user owns, still alive.
       */
      readonly file_uuid: string;
      /** @description Spoken language hint. An omitted or null value uses automatic detection. */
      readonly language?:
        | components["schemas"]["StudioTranscriptLanguage"]
        | null;
      /**
       * Latin Words
       * @description Write English words and names in their original Latin spelling (ChatGPT); false writes them in Persian script.
       * @default true
       */
      readonly latin_words: boolean;
      /**
       * Smart Terms
       * @deprecated
       * @description Ignored: no text model is asked. Accepted so that apps which still send it keep working.
       * @default false
       */
      readonly smart_terms: boolean;
      /**
       * Replace Transcript Uuid
       * @description Rebuild only when this UUID is the current completed transcript of the file.
       */
      readonly replace_transcript_uuid?: string | null;
    };
    /** RetimeWordsRequest */
    readonly RetimeWordsRequest: {
      /**
       * Words
       * @description The words being edited, in order.
       */
      readonly words: readonly components["schemas"]["TimedWordRequest"][];
      /**
       * Text
       * @description What they say after the edit, words split by spaces.
       */
      readonly text: string;
      /**
       * Before Ms
       * @description Where the word before these ends; the new words stay after it.
       */
      readonly before_ms?: number | null;
      /**
       * After Ms
       * @description Where the word after these starts; the new words stay before it.
       */
      readonly after_ms?: number | null;
      /**
       * Min Word Ms
       * @description The shortest a word may be shown.
       * @default 50
       */
      readonly min_word_ms: number;
    };
    /** RetimeWordsResponse */
    readonly RetimeWordsResponse: {
      /**
       * Words
       * @description The words after the edit, each with its time.
       */
      readonly words: readonly components["schemas"]["TimedWordResponse"][];
    };
    /** SaveCaptionPresetRequest */
    readonly SaveCaptionPresetRequest: {
      /**
       * Name
       * @description Shown to the user.
       */
      readonly name: string;
      /** @description The look of the caption; every field is checked when it is saved. */
      readonly config: components["schemas"]["CaptionTemplate-Input"];
      /**
       * Schema Version
       * @description The version of the caption template format.
       * @default 1
       * @constant
       */
      readonly schema_version: 1;
    };
    /** SaveDesignRequest */
    readonly SaveDesignRequest: {
      /**
       * Document
       * @description What is on the canvas, in the frontend's own format.
       */
      readonly document: {
        readonly [key: string]: unknown;
      };
      /**
       * Schema Version
       * @description Which version of the frontend's format `document` is in.
       * @default 1
       */
      readonly schema_version: number;
      /**
       * Revision
       * @description The revision this save was made from; a save from an older one is refused with 409.
       */
      readonly revision: number;
    };
    /** SaveDictionaryTermRequest */
    readonly SaveDictionaryTermRequest: {
      /**
       * Preferred
       * @description How the user wants the term written.
       */
      readonly preferred: string;
      /**
       * Variants
       * @description Ways the speech recognizer hears the term (`پر پیکس`); repeats and empty ones are dropped.
       */
      readonly variants?: readonly string[];
    };
    /**
     * StudioTranscriptLanguage
     * @enum {string}
     */
    readonly StudioTranscriptLanguage: "auto" | "en" | "fa";
    /**
     * StudioTranscriptQuotaStatus
     * @description How the app should tell a user where they stand against their plan's daily limit.
     * @enum {string}
     */
    readonly StudioTranscriptQuotaStatus: "OK" | "LOW" | "LAST" | "REACHED";
    /**
     * StudioTranscriptStatus
     * @enum {string}
     */
    readonly StudioTranscriptStatus: "PROCESSING" | "COMPLETED" | "FAILED";
    /** SubscriptionPlanListResponse */
    readonly SubscriptionPlanListResponse: {
      /** Items */
      readonly items: readonly components["schemas"]["SubscriptionPlanResponse"][];
      /** Total Count */
      readonly total_count: number;
    };
    /** SubscriptionPurchaseRequest */
    readonly SubscriptionPurchaseRequest: {
      /**
       * Plan Uuid
       * Format: uuid
       */
      readonly plan_uuid: string;
    };
    /** SubtitleFilesRequest */
    readonly SubtitleFilesRequest: {
      /**
       * Words
       * @description The words of the caption, in any order.
       */
      readonly words: readonly components["schemas"]["RawWordRequest"][];
      /**
       * Min Word Ms
       * @description The shortest a word may be shown.
       * @default 50
       */
      readonly min_word_ms: number;
      /**
       * Max Chars Per Line
       * @description The longest a subtitle line may be.
       * @default 42
       */
      readonly max_chars_per_line: number;
      /**
       * Max Lines
       * @description The most lines one subtitle may have.
       * @default 2
       */
      readonly max_lines: number;
      /**
       * Max Cue Seconds
       * @description The longest one subtitle stays.
       * @default 7
       */
      readonly max_cue_seconds: number;
    };
    /** SubtitleFilesResponse */
    readonly SubtitleFilesResponse: {
      /**
       * Srt
       * @description A standard SRT file.
       */
      readonly srt: string;
      /**
       * Vtt
       * @description A WebVTT file with the time of every word, for players that highlight along.
       */
      readonly vtt: string;
      /**
       * Text
       * @description The words as plain text.
       */
      readonly text: string;
    };
    /** SuggestTermsRequest */
    readonly SuggestTermsRequest: {
      /**
       * Corrections
       * @description What the user changed while editing: the recognized text as `heard`, theirs as `preferred`.
       */
      readonly corrections?:
        | readonly components["schemas"]["DictionaryPairRequest"][]
        | null;
      /**
       * Before Words
       * @description Instead of `corrections`: the words as they were before the edit; `after_words` is required too.
       */
      readonly before_words?: readonly string[] | null;
      /**
       * After Words
       * @description The words as the user left them; the replaced ones are found by comparing with `before_words`.
       */
      readonly after_words?: readonly string[] | null;
    };
    /** TermSuggestionResponse */
    readonly TermSuggestionResponse: {
      /** Heard */
      readonly heard: string;
      /** Preferred */
      readonly preferred: string;
    };
    /** TermSuggestionsResponse */
    readonly TermSuggestionsResponse: {
      /**
       * Suggestions
       * @description Corrections worth remembering.
       */
      readonly suggestions: readonly components["schemas"]["TermSuggestionResponse"][];
    };
    /** TimedWordRequest */
    readonly TimedWordRequest: {
      /** Text */
      readonly text: string;
      /**
       * Start Ms
       * @description Where the word starts, in milliseconds.
       */
      readonly start_ms: number;
      /**
       * End Ms
       * @description Where the word ends; not before it starts.
       */
      readonly end_ms: number;
      /**
       * Emphasis
       * @description Marked as a key word.
       */
      readonly emphasis?: boolean | null;
      /**
       * Role
       * @description The role it is drawn in.
       */
      readonly role?: string | null;
      /**
       * Emoji
       * @description An emoji shown over the word.
       */
      readonly emoji?: string | null;
    };
    /** TimedWordResponse */
    readonly TimedWordResponse: {
      /** Text */
      readonly text: string;
      /** Start Ms */
      readonly start_ms: number;
      /** End Ms */
      readonly end_ms: number;
      /** Emphasis */
      readonly emphasis: boolean | null;
      /** Role */
      readonly role: string | null;
      /** Emoji */
      readonly emoji: string | null;
    };
    /** TopupNextTierResponse */
    readonly TopupNextTierResponse: {
      /** From Amount Usdmicro */
      readonly from_amount_usdmicro: number;
      /** Discount Irr */
      readonly discount_irr: number | null;
    };
    /**
     * TopupPolicyResponse
     * @description What a customer may see of the top-up pricing: the charge range and the discount tiers.
     */
    readonly TopupPolicyResponse: {
      /** Min Amount Usdmicro */
      readonly min_amount_usdmicro: number;
      /** Max Amount Usdmicro */
      readonly max_amount_usdmicro: number;
      /** Tiers */
      readonly tiers: readonly components["schemas"]["TopupTierSchema"][];
    };
    /** TopupQuoteResponse */
    readonly TopupQuoteResponse: {
      /** Amount Usdmicro */
      readonly amount_usdmicro: number;
      /** Discount Irr */
      readonly discount_irr: number | null;
      /** Base Price Irr */
      readonly base_price_irr?: number | null;
      /** Payable Irr */
      readonly payable_irr?: number | null;
      readonly next_tier: components["schemas"]["TopupNextTierResponse"] | null;
    };
    /**
     * TranscriptExportFormat
     * @enum {string}
     */
    readonly TranscriptExportFormat: "srt" | "vtt";
    /** TranscriptListResponse */
    readonly TranscriptListResponse: {
      /**
       * Items
       * @description One per file that has a transcript: its current one, else its newest failed attempt.
       */
      readonly items: readonly components["schemas"]["TranscriptSummaryResponse"][];
    };
    /** TranscriptQuotaResponse */
    readonly TranscriptQuotaResponse: {
      /**
       * Daily Limit
       * @description How many new transcripts the user's plan lets them start in 24 hours; null when it sets no limit.
       */
      readonly daily_limit: number | null;
      /**
       * Used Today
       * @description How many they started in the last 24 hours; a failed attempt counts.
       */
      readonly used_today: number;
      /**
       * Remaining
       * @description How many they can still start; 0 once the limit is reached, null when the plan sets no limit.
       */
      readonly remaining: number | null;
      /** @description How to tell it: OK, LOW (the end is near), LAST (one left) or REACHED (none left, waiting frees one). A plan with no limit is always OK. */
      readonly status: components["schemas"]["StudioTranscriptQuotaStatus"];
      /**
       * Resets At
       * @description When they can start the next one, once the limit is reached; null while some are left, and null when the plan sets no limit.
       */
      readonly resets_at: string | null;
      /**
       * Max Duration Seconds
       * @description The longest sound, in seconds, the user's plan lets them ask subtitles for; a longer file is refused. Null when the plan sets no limit.
       */
      readonly max_duration_seconds: number | null;
      /**
       * Daily Seconds Limit
       * @description How many seconds of sound the plan lets them ask subtitles for in 24 hours; null when no limit.
       */
      readonly daily_seconds_limit: number | null;
      /**
       * Daily Seconds Remaining
       * @description How many of those are left; a file longer than this is refused. Null when no limit.
       */
      readonly daily_seconds_remaining: number | null;
      /**
       * Monthly Seconds Limit
       * @description How many seconds of sound the plan lets them ask subtitles for in 30 days; null when no limit.
       */
      readonly monthly_seconds_limit: number | null;
      /**
       * Monthly Seconds Remaining
       * @description How many of those are left; a file longer than this is refused. Null when no limit.
       */
      readonly monthly_seconds_remaining: number | null;
    };
    /** TranscriptResponse */
    readonly TranscriptResponse: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * File Uuid
       * Format: uuid
       */
      readonly file_uuid: string;
      /** @description PROCESSING while it is being made (read again soon), then COMPLETED or FAILED. */
      readonly status: components["schemas"]["StudioTranscriptStatus"];
      /**
       * In Review
       * @description Whether the transcription is waiting for operator review.
       */
      readonly in_review: boolean;
      /**
       * Words
       * @description Empty until COMPLETED.
       */
      readonly words: readonly components["schemas"]["TranscriptWordResponse"][];
      /** Text */
      readonly text: string;
      /** Language */
      readonly language: string | null;
      /** Duration Ms */
      readonly duration_ms: number | null;
      /**
       * Failure Message
       * @description Why it failed, when it did.
       */
      readonly failure_message: string | null;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Expire At
       * Format: date-time
       * @description When the transcript ends, with the content it belongs to.
       */
      readonly expire_at: string;
    };
    /** TranscriptSummaryResponse */
    readonly TranscriptSummaryResponse: {
      /**
       * Uuid
       * Format: uuid
       */
      readonly uuid: string;
      /**
       * File Uuid
       * Format: uuid
       */
      readonly file_uuid: string;
      readonly status: components["schemas"]["StudioTranscriptStatus"];
      /**
       * In Review
       * @description Whether the transcription is waiting for operator review.
       */
      readonly in_review: boolean;
      /** Language */
      readonly language: string | null;
      /** Duration Ms */
      readonly duration_ms: number | null;
      /** Failure Message */
      readonly failure_message: string | null;
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Expire At
       * Format: date-time
       */
      readonly expire_at: string;
    };
    /** TranscriptWordResponse */
    readonly TranscriptWordResponse: {
      /** Text */
      readonly text: string;
      /**
       * Start Ms
       * @description Milliseconds from the start of the file.
       */
      readonly start_ms: number;
      /** End Ms */
      readonly end_ms: number;
      /** Speaker */
      readonly speaker: string | null;
      /**
       * Emoji
       * @description An emoji suggested for the word, to send back when asking for highlights; not drawn by itself.
       */
      readonly emoji: string | null;
    };
    /** UpdateApiTokenRequest */
    readonly UpdateApiTokenRequest: {
      /** Name */
      readonly name?: string | null;
      /** Daily Limit Usdmicro */
      readonly daily_limit_usdmicro?: number | null;
      /** Monthly Limit Usdmicro */
      readonly monthly_limit_usdmicro?: number | null;
    };
    /** UserCaptionPresetsResponse */
    readonly UserCaptionPresetsResponse: {
      /**
       * System
       * @description The admin's presets offered to everyone, in order.
       */
      readonly system: readonly components["schemas"]["CaptionPresetResponse"][];
      /**
       * Mine
       * @description The presets this user saved, oldest first.
       */
      readonly mine: readonly components["schemas"]["CaptionPresetResponse"][];
      /**
       * Mine Limit
       * @description How many presets of their own the user's plan lets them keep; null when it sets no limit.
       */
      readonly mine_limit: number | null;
    };
    /** UserChargeWalletRequest */
    readonly UserChargeWalletRequest: {
      /** Amount Usdmicro */
      readonly amount_usdmicro: number;
    };
    /** UserEditInfoRequest */
    readonly UserEditInfoRequest: {
      /**
       * Email
       * @example info@PERPIXai.com
       */
      readonly email?: string | null;
      /**
       * Name
       * @example Joan hanson
       */
      readonly name?: string | null;
      /**
       * @example {
       *       "web_app": {
       *         "theme": "system"
       *       }
       *     }
       */
      readonly user_setting?: components["schemas"]["JsonObject-Input"] | null;
    };
    /** UserEditInfoResponse */
    readonly UserEditInfoResponse: {
      /** Email */
      readonly email: string | null;
      /** Phone Number */
      readonly phone_number: string;
      /** Name */
      readonly name: string | null;
      /**
       * Is Verified
       * @default false
       */
      readonly is_verified: boolean;
      /** Scopes */
      readonly scopes: readonly string[];
      /** Default Wallet Uuid */
      readonly default_wallet_uuid: string | null;
      /**
       * Is Active
       * @default true
       */
      readonly is_active: boolean;
      readonly user_setting?: components["schemas"]["JsonObject-Output"];
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
    };
    /** UserGetInfoResponse */
    readonly UserGetInfoResponse: {
      /** Email */
      readonly email: string | null;
      /** Phone Number */
      readonly phone_number: string;
      /** Name */
      readonly name: string | null;
      /**
       * Is Verified
       * @default false
       */
      readonly is_verified: boolean;
      /** Scopes */
      readonly scopes: readonly string[];
      /** Default Wallet Uuid */
      readonly default_wallet_uuid: string | null;
      /**
       * Is Active
       * @default true
       */
      readonly is_active: boolean;
      readonly user_setting?: components["schemas"]["JsonObject-Output"];
      /**
       * Created At
       * Format: date-time
       */
      readonly created_at: string;
      /**
       * Updated At
       * Format: date-time
       */
      readonly updated_at: string;
    };
    /** WordEmojiResponse */
    readonly WordEmojiResponse: {
      /**
       * Index
       * @description The position in `words` of the word.
       */
      readonly index: number;
      /** Emoji */
      readonly emoji: string;
    };
  };
  responses: never;
  parameters: never;
  requestBodies: never;
  headers: never;
  pathItems: never;
}
export type SchemaActivateUserSubscriptionRequest =
  components["schemas"]["ActivateUserSubscriptionRequest"];
export type SchemaAdminCaptionPresetResponse =
  components["schemas"]["AdminCaptionPresetResponse"];
export type SchemaAdminIdentityResponse =
  components["schemas"]["AdminIdentityResponse"];
export type SchemaAdminPageAdminReportBucket =
  components["schemas"]["AdminPage_AdminReportBucket_"];
export type SchemaAdminPageAuditRow =
  components["schemas"]["AdminPage_AuditRow_"];
export type SchemaAdminPageFilesRow =
  components["schemas"]["AdminPage_FilesRow_"];
export type SchemaAdminPageGenerationDetail =
  components["schemas"]["AdminPage_GenerationDetail_"];
export type SchemaAdminPageMessageRow =
  components["schemas"]["AdminPage_MessageRow_"];
export type SchemaAdminPageModelsRow =
  components["schemas"]["AdminPage_ModelsRow_"];
export type SchemaAdminPagePaymentsRow =
  components["schemas"]["AdminPage_PaymentsRow_"];
export type SchemaAdminPagePlansRow =
  components["schemas"]["AdminPage_PlansRow_"];
export type SchemaAdminPageProvidersRow =
  components["schemas"]["AdminPage_ProvidersRow_"];
export type SchemaAdminPageSessionsRow =
  components["schemas"]["AdminPage_SessionsRow_"];
export type SchemaAdminPageSubscriptionOperationRow =
  components["schemas"]["AdminPage_SubscriptionOperationRow_"];
export type SchemaAdminPageSubscriptionsRow =
  components["schemas"]["AdminPage_SubscriptionsRow_"];
export type SchemaAdminPageTasksRow =
  components["schemas"]["AdminPage_TasksRow_"];
export type SchemaAdminPageTokensRow =
  components["schemas"]["AdminPage_TokensRow_"];
export type SchemaAdminPageTransactionsRow =
  components["schemas"]["AdminPage_TransactionsRow_"];
export type SchemaAdminPageUsersRow =
  components["schemas"]["AdminPage_UsersRow_"];
export type SchemaAdminPageWalletsRow =
  components["schemas"]["AdminPage_WalletsRow_"];
export type SchemaAdminReasonRequest =
  components["schemas"]["AdminReasonRequest"];
export type SchemaAdminReportBucket =
  components["schemas"]["AdminReportBucket"];
export type SchemaAdminSessionListResponse =
  components["schemas"]["AdminSessionListResponse"];
export type SchemaAdminSessionResponse =
  components["schemas"]["AdminSessionResponse"];
export type SchemaAdminSort = components["schemas"]["AdminSort"];
export type SchemaAdminTopupPolicyResponse =
  components["schemas"]["AdminTopupPolicyResponse"];
export type SchemaAiRegistryModeDefinition =
  components["schemas"]["AiRegistryModeDefinition"];
export type SchemaAiRegistryModelCreateRequest =
  components["schemas"]["AiRegistryModelCreateRequest"];
export type SchemaAiRegistryModelDetail =
  components["schemas"]["AiRegistryModelDetail"];
export type SchemaAiRegistryModelOrderRequest =
  components["schemas"]["AiRegistryModelOrderRequest"];
export type SchemaAiRegistryModelOwnerEnum =
  components["schemas"]["AiRegistryModelOwnerEnum"];
export type SchemaAiRegistryModelProviderLinkCreateRequest =
  components["schemas"]["AiRegistryModelProviderLinkCreateRequest"];
export type SchemaAiRegistryModelProviderLinkDetail =
  components["schemas"]["AiRegistryModelProviderLinkDetail"];
export type SchemaAiRegistryModelProviderLinkUpdateRequest =
  components["schemas"]["AiRegistryModelProviderLinkUpdateRequest"];
export type SchemaAiRegistryModelProviderOrderRequest =
  components["schemas"]["AiRegistryModelProviderOrderRequest"];
export type SchemaAiRegistryModelSupportedTypesEnum =
  components["schemas"]["AiRegistryModelSupportedTypesEnum"];
export type SchemaAiRegistryModelUpdateRequest =
  components["schemas"]["AiRegistryModelUpdateRequest"];
export type SchemaAiRegistryProviderCreateRequest =
  components["schemas"]["AiRegistryProviderCreateRequest"];
export type SchemaAiRegistryProviderDetail =
  components["schemas"]["AiRegistryProviderDetail"];
export type SchemaAiRegistryProviderKeyDetail =
  components["schemas"]["AiRegistryProviderKeyDetail"];
export type SchemaAiRegistryProviderKeyRequest =
  components["schemas"]["AiRegistryProviderKeyRequest"];
export type SchemaAiRegistryProviderNameEnum =
  components["schemas"]["AiRegistryProviderNameEnum"];
export type SchemaAiRegistryProviderUnavailableReasonEnum =
  components["schemas"]["AiRegistryProviderUnavailableReasonEnum"];
export type SchemaAiRegistryProviderUpdateRequest =
  components["schemas"]["AiRegistryProviderUpdateRequest"];
export type SchemaAiTaskMessageError =
  components["schemas"]["AiTaskMessageError"];
export type SchemaAiTaskMessageResponse =
  components["schemas"]["AiTaskMessageResponse"];
export type SchemaAiTaskMessageStatusEnum =
  components["schemas"]["AiTaskMessageStatusEnum"];
export type SchemaAiTaskRuleEnum = components["schemas"]["AiTaskRuleEnum"];
export type SchemaAiTaskTypeEnum = components["schemas"]["AiTaskTypeEnum"];
export type SchemaAnimator = components["schemas"]["Animator"];
export type SchemaApplicationErrorCode =
  components["schemas"]["ApplicationErrorCode"];
export type SchemaApplicationErrorResponse =
  components["schemas"]["ApplicationErrorResponse"];
export type SchemaAuditRow = components["schemas"]["AuditRow"];
export type SchemaBase = components["schemas"]["Base"];
export type SchemaBox = components["schemas"]["Box"];
export type SchemaCaptionPresetListResponse =
  components["schemas"]["CaptionPresetListResponse"];
export type SchemaCaptionPresetOrderRequest =
  components["schemas"]["CaptionPresetOrderRequest"];
export type SchemaCaptionPresetResponse =
  components["schemas"]["CaptionPresetResponse"];
export type SchemaCaptionTemplateInput =
  components["schemas"]["CaptionTemplate-Input"];
export type SchemaCaptionTemplateOutput =
  components["schemas"]["CaptionTemplate-Output"];
export type SchemaChargeWalletRequest =
  components["schemas"]["ChargeWalletRequest"];
export type SchemaCreateSubscriptionPlanRequest =
  components["schemas"]["CreateSubscriptionPlanRequest"];
export type SchemaCreateWalletTransactionResponse =
  components["schemas"]["CreateWalletTransactionResponse"];
export type SchemaCurrencyExchangeRateRefreshResponse =
  components["schemas"]["CurrencyExchangeRateRefreshResponse"];
export type SchemaCurrencyUnitEnum = components["schemas"]["CurrencyUnitEnum"];
export type SchemaDeactivateUserSubscriptionRequest =
  components["schemas"]["DeactivateUserSubscriptionRequest"];
export type SchemaDecoration = components["schemas"]["Decoration"];
export type SchemaDecorationSelect = components["schemas"]["DecorationSelect"];
export type SchemaEmoji = components["schemas"]["Emoji"];
export type SchemaFileManagerAdminDeleteBulkRequest =
  components["schemas"]["FileManagerAdminDeleteBulkRequest"];
export type SchemaFileManagerAdminDeleteBulkResponse =
  components["schemas"]["FileManagerAdminDeleteBulkResponse"];
export type SchemaFileManagerAdminFileResponse =
  components["schemas"]["FileManagerAdminFileResponse"];
export type SchemaFileManagerAdminUpdateFileRequest =
  components["schemas"]["FileManagerAdminUpdateFileRequest"];
export type SchemaFileManagerPresignedUrlsResponse =
  components["schemas"]["FileManagerPresignedUrlsResponse"];
export type SchemaFilesRow = components["schemas"]["FilesRow"];
export type SchemaFill = components["schemas"]["Fill"];
export type SchemaFont = components["schemas"]["Font"];
export type SchemaGenerationActionRequest =
  components["schemas"]["GenerationActionRequest"];
export type SchemaGenerationDetail = components["schemas"]["GenerationDetail"];
export type SchemaGenerationExternalTaskRequest =
  components["schemas"]["GenerationExternalTaskRequest"];
export type SchemaGenerationFailureActionEnum =
  components["schemas"]["GenerationFailureActionEnum"];
export type SchemaGenerationFailureReasonEnum =
  components["schemas"]["GenerationFailureReasonEnum"];
export type SchemaGenerationReviewReasonEnum =
  components["schemas"]["GenerationReviewReasonEnum"];
export type SchemaGenerationReviewResponse =
  components["schemas"]["GenerationReviewResponse"];
export type SchemaGenerationSetCostRequest =
  components["schemas"]["GenerationSetCostRequest"];
export type SchemaGenerationStatusEnum =
  components["schemas"]["GenerationStatusEnum"];
export type SchemaGetWalletTransactionsResponse =
  components["schemas"]["GetWalletTransactionsResponse"];
export type SchemaGradient = components["schemas"]["Gradient"];
export type SchemaHttpValidationError =
  components["schemas"]["HTTPValidationError"];
export type SchemaJitter = components["schemas"]["Jitter"];
export type SchemaLayout = components["schemas"]["Layout"];
export type SchemaLinkPricingEntrySchema =
  components["schemas"]["LinkPricingEntrySchema"];
export type SchemaLinkPricingSchema =
  components["schemas"]["LinkPricingSchema"];
export type SchemaLlmErrorResponse = components["schemas"]["LlmErrorResponse"];
export type SchemaLlmModelUsageSchema =
  components["schemas"]["LlmModelUsageSchema"];
export type SchemaLlmProtocolEnum = components["schemas"]["LlmProtocolEnum"];
export type SchemaLlmProviderUsageSchema =
  components["schemas"]["LlmProviderUsageSchema"];
export type SchemaLlmUsageReportSchema =
  components["schemas"]["LlmUsageReportSchema"];
export type SchemaLlmUserUsageSchema =
  components["schemas"]["LlmUserUsageSchema"];
export type SchemaMessageRow = components["schemas"]["MessageRow"];
export type SchemaModelImportProviderSchema =
  components["schemas"]["ModelImportProviderSchema"];
export type SchemaModelImportResultSchema =
  components["schemas"]["ModelImportResultSchema"];
export type SchemaModelImportSchema =
  components["schemas"]["ModelImportSchema"];
export type SchemaModelsRow = components["schemas"]["ModelsRow"];
export type SchemaPaymentFinancialStatus =
  components["schemas"]["PaymentFinancialStatus"];
export type SchemaPaymentFulfillmentStatus =
  components["schemas"]["PaymentFulfillmentStatus"];
export type SchemaPaymentsRow = components["schemas"]["PaymentsRow"];
export type SchemaPlanSettings = components["schemas"]["PlanSettings"];
export type SchemaPlansRow = components["schemas"]["PlansRow"];
export type SchemaProvidersRow = components["schemas"]["ProvidersRow"];
export type SchemaRoleRule = components["schemas"]["RoleRule"];
export type SchemaRoleStyleInput = components["schemas"]["RoleStyle-Input"];
export type SchemaRoleStyleOutput = components["schemas"]["RoleStyle-Output"];
export type SchemaSaveAdminCaptionPresetRequest =
  components["schemas"]["SaveAdminCaptionPresetRequest"];
export type SchemaSelector = components["schemas"]["Selector"];
export type SchemaSessionsRow = components["schemas"]["SessionsRow"];
export type SchemaShadow = components["schemas"]["Shadow"];
export type SchemaSmsTestRequest = components["schemas"]["SmsTestRequest"];
export type SchemaSmsTestResponse = components["schemas"]["SmsTestResponse"];
export type SchemaStateStyleInput = components["schemas"]["StateStyle-Input"];
export type SchemaStateStyleOutput = components["schemas"]["StateStyle-Output"];
export type SchemaStatesInput = components["schemas"]["States-Input"];
export type SchemaStatesOutput = components["schemas"]["States-Output"];
export type SchemaStroke = components["schemas"]["Stroke"];
export type SchemaStudioPlanSettings =
  components["schemas"]["StudioPlanSettings"];
export type SchemaSubscriptionKind = components["schemas"]["SubscriptionKind"];
export type SchemaSubscriptionOperationRow =
  components["schemas"]["SubscriptionOperationRow"];
export type SchemaSubscriptionPlanResponse =
  components["schemas"]["SubscriptionPlanResponse"];
export type SchemaSubscriptionsRow = components["schemas"]["SubscriptionsRow"];
export type SchemaSuperadminDeleteUserRequest =
  components["schemas"]["SuperadminDeleteUserRequest"];
export type SchemaSupportedCurrency =
  components["schemas"]["SupportedCurrency"];
export type SchemaTasksRow = components["schemas"]["TasksRow"];
export type SchemaText = components["schemas"]["Text"];
export type SchemaTokenRatesSchema = components["schemas"]["TokenRatesSchema"];
export type SchemaTokenTierSchema = components["schemas"]["TokenTierSchema"];
export type SchemaTokensRow = components["schemas"]["TokensRow"];
export type SchemaTopupTierSchema = components["schemas"]["TopupTierSchema"];
export type SchemaTransactionsRow = components["schemas"]["TransactionsRow"];
export type SchemaUpdateSubscriptionPlanRequest =
  components["schemas"]["UpdateSubscriptionPlanRequest"];
export type SchemaUpdateTopupPolicyRequest =
  components["schemas"]["UpdateTopupPolicyRequest"];
export type SchemaUserSubscriptionResponse =
  components["schemas"]["UserSubscriptionResponse"];
export type SchemaUsersRow = components["schemas"]["UsersRow"];
export type SchemaValidationError = components["schemas"]["ValidationError"];
export type SchemaWalletOperationSourceEnum =
  components["schemas"]["WalletOperationSourceEnum"];
export type SchemaWalletTransactionResponse =
  components["schemas"]["WalletTransactionResponse"];
export type SchemaWalletTransactionTypeEnum =
  components["schemas"]["WalletTransactionTypeEnum"];
export type SchemaWalletsRow = components["schemas"]["WalletsRow"];
export type SchemaWordState = components["schemas"]["WordState"];
export type SchemaAccessTokenResponse =
  components["schemas"]["AccessTokenResponse"];
export type SchemaAiRegistryModeResponse =
  components["schemas"]["AiRegistryModeResponse"];
export type SchemaAiRegistryModelSummary =
  components["schemas"]["AiRegistryModelSummary"];
export type SchemaAiTaskListResponse =
  components["schemas"]["AiTaskListResponse"];
export type SchemaAiTaskResponse = components["schemas"]["AiTaskResponse"];
export type SchemaApiTokenListResponse =
  components["schemas"]["ApiTokenListResponse"];
export type SchemaApiTokenResponse = components["schemas"]["ApiTokenResponse"];
export type SchemaAuthStartRequest = components["schemas"]["AuthStartRequest"];
export type SchemaAuthStartResponse =
  components["schemas"]["AuthStartResponse"];
export type SchemaBodyFileManagerReplaceFile =
  components["schemas"]["Body_file_manager_replace_file"];
export type SchemaBodyFileManagerSimpleUpload =
  components["schemas"]["Body_file_manager_simple_upload"];
export type SchemaBodyStudioStudioSimpleUpload =
  components["schemas"]["Body_studio_studio_simple_upload"];
export type SchemaChallengeResponse =
  components["schemas"]["ChallengeResponse"];
export type SchemaCleanWordsRequest =
  components["schemas"]["CleanWordsRequest"];
export type SchemaCleanWordsResponse =
  components["schemas"]["CleanWordsResponse"];
export type SchemaCopyCaptionPresetRequest =
  components["schemas"]["CopyCaptionPresetRequest"];
export type SchemaCreateApiTokenRequest =
  components["schemas"]["CreateApiTokenRequest"];
export type SchemaCreateDesignRequest =
  components["schemas"]["CreateDesignRequest"];
export type SchemaCreatedApiTokenResponse =
  components["schemas"]["CreatedApiTokenResponse"];
export type SchemaCsrfResponse = components["schemas"]["CsrfResponse"];
export type SchemaDesignListResponse =
  components["schemas"]["DesignListResponse"];
export type SchemaDesignResponse = components["schemas"]["DesignResponse"];
export type SchemaDesignSummaryResponse =
  components["schemas"]["DesignSummaryResponse"];
export type SchemaDictionaryPairRequest =
  components["schemas"]["DictionaryPairRequest"];
export type SchemaDictionaryResponse =
  components["schemas"]["DictionaryResponse"];
export type SchemaDictionaryTermResponse =
  components["schemas"]["DictionaryTermResponse"];
export type SchemaEstimateTaskCostRequest =
  components["schemas"]["EstimateTaskCostRequest"];
export type SchemaEstimateTaskCostResponse =
  components["schemas"]["EstimateTaskCostResponse"];
export type SchemaFileManagerMediaMetadataResponse =
  components["schemas"]["FileManagerMediaMetadataResponse"];
export type SchemaFileManagerMultipartCompleteRequest =
  components["schemas"]["FileManagerMultipartCompleteRequest"];
export type SchemaFileManagerMultipartCompletedPart =
  components["schemas"]["FileManagerMultipartCompletedPart"];
export type SchemaFileManagerMultipartInitiateRequest =
  components["schemas"]["FileManagerMultipartInitiateRequest"];
export type SchemaFileManagerMultipartInitiateResponse =
  components["schemas"]["FileManagerMultipartInitiateResponse"];
export type SchemaFileManagerMultipartPresignPartRequest =
  components["schemas"]["FileManagerMultipartPresignPartRequest"];
export type SchemaFileManagerMultipartPresignPartResponse =
  components["schemas"]["FileManagerMultipartPresignPartResponse"];
export type SchemaFileManagerPresignedUrlsListResponse =
  components["schemas"]["FileManagerPresignedUrlsListResponse"];
export type SchemaFileManagerPresignedUrlsRequest =
  components["schemas"]["FileManagerPresignedUrlsRequest"];
export type SchemaFileManagerUploadFileResponse =
  components["schemas"]["FileManagerUploadFileResponse"];
export type SchemaFileManagerUserFilesResponse =
  components["schemas"]["FileManagerUserFilesResponse"];
export type SchemaGenerateTaskRequest =
  components["schemas"]["GenerateTaskRequest"];
export type SchemaGetWalletResponse =
  components["schemas"]["GetWalletResponse"];
export type SchemaHighlightDensity = components["schemas"]["HighlightDensity"];
export type SchemaHighlightWordRequest =
  components["schemas"]["HighlightWordRequest"];
export type SchemaHighlightWordsRequest =
  components["schemas"]["HighlightWordsRequest"];
export type SchemaHighlightWordsResponse =
  components["schemas"]["HighlightWordsResponse"];
export type SchemaImportDictionaryRequest =
  components["schemas"]["ImportDictionaryRequest"];
export type SchemaJsonArrayInput = components["schemas"]["JsonArray-Input"];
export type SchemaJsonArrayOutput = components["schemas"]["JsonArray-Output"];
export type SchemaJsonObjectInput = components["schemas"]["JsonObject-Input"];
export type SchemaJsonObjectOutput = components["schemas"]["JsonObject-Output"];
export type SchemaJsonValueInput = components["schemas"]["JsonValue-Input"];
export type SchemaJsonValueOutput = components["schemas"]["JsonValue-Output"];
export type SchemaLlmKeyUsageSchema =
  components["schemas"]["LlmKeyUsageSchema"];
export type SchemaLlmPublicModelResponse =
  components["schemas"]["LlmPublicModelResponse"];
export type SchemaLlmRequestLogListResponse =
  components["schemas"]["LlmRequestLogListResponse"];
export type SchemaLlmRequestLogResponse =
  components["schemas"]["LlmRequestLogResponse"];
export type SchemaLlmRequestStatusEnum =
  components["schemas"]["LlmRequestStatusEnum"];
export type SchemaLlmUserDailyUsagePointResponse =
  components["schemas"]["LlmUserDailyUsagePointResponse"];
export type SchemaLlmUserDailyUsageResponse =
  components["schemas"]["LlmUserDailyUsageResponse"];
export type SchemaLlmUserModelUsageResponse =
  components["schemas"]["LlmUserModelUsageResponse"];
export type SchemaLoginRequest = components["schemas"]["LoginRequest"];
export type SchemaMachineScope = components["schemas"]["MachineScope"];
export type SchemaPasswordChangeRequest =
  components["schemas"]["PasswordChangeRequest"];
export type SchemaPasswordResetChallengeRequest =
  components["schemas"]["PasswordResetChallengeRequest"];
export type SchemaPasswordResetRequest =
  components["schemas"]["PasswordResetRequest"];
export type SchemaPasswordStepResponse =
  components["schemas"]["PasswordStepResponse"];
export type SchemaPaymentDetailsResponse =
  components["schemas"]["PaymentDetailsResponse"];
export type SchemaPaymentExecutionStatus =
  components["schemas"]["PaymentExecutionStatus"];
export type SchemaPaymentHistoryItemResponse =
  components["schemas"]["PaymentHistoryItemResponse"];
export type SchemaPaymentListResponse =
  components["schemas"]["PaymentListResponse"];
export type SchemaPaymentResponse = components["schemas"]["PaymentResponse"];
export type SchemaPublicExchangeRateResponse =
  components["schemas"]["PublicExchangeRateResponse"];
export type SchemaRawWordRequest = components["schemas"]["RawWordRequest"];
export type SchemaRegistrationChallengeRequest =
  components["schemas"]["RegistrationChallengeRequest"];
export type SchemaRegistrationRequest =
  components["schemas"]["RegistrationRequest"];
export type SchemaRegistrationStepResponse =
  components["schemas"]["RegistrationStepResponse"];
export type SchemaRequestTranscriptRequest =
  components["schemas"]["RequestTranscriptRequest"];
export type SchemaRetimeWordsRequest =
  components["schemas"]["RetimeWordsRequest"];
export type SchemaRetimeWordsResponse =
  components["schemas"]["RetimeWordsResponse"];
export type SchemaSaveCaptionPresetRequest =
  components["schemas"]["SaveCaptionPresetRequest"];
export type SchemaSaveDesignRequest =
  components["schemas"]["SaveDesignRequest"];
export type SchemaSaveDictionaryTermRequest =
  components["schemas"]["SaveDictionaryTermRequest"];
export type SchemaStudioTranscriptLanguage =
  components["schemas"]["StudioTranscriptLanguage"];
export type SchemaStudioTranscriptQuotaStatus =
  components["schemas"]["StudioTranscriptQuotaStatus"];
export type SchemaStudioTranscriptStatus =
  components["schemas"]["StudioTranscriptStatus"];
export type SchemaSubscriptionPlanListResponse =
  components["schemas"]["SubscriptionPlanListResponse"];
export type SchemaSubscriptionPurchaseRequest =
  components["schemas"]["SubscriptionPurchaseRequest"];
export type SchemaSubtitleFilesRequest =
  components["schemas"]["SubtitleFilesRequest"];
export type SchemaSubtitleFilesResponse =
  components["schemas"]["SubtitleFilesResponse"];
export type SchemaSuggestTermsRequest =
  components["schemas"]["SuggestTermsRequest"];
export type SchemaTermSuggestionResponse =
  components["schemas"]["TermSuggestionResponse"];
export type SchemaTermSuggestionsResponse =
  components["schemas"]["TermSuggestionsResponse"];
export type SchemaTimedWordRequest = components["schemas"]["TimedWordRequest"];
export type SchemaTimedWordResponse =
  components["schemas"]["TimedWordResponse"];
export type SchemaTopupNextTierResponse =
  components["schemas"]["TopupNextTierResponse"];
export type SchemaTopupPolicyResponse =
  components["schemas"]["TopupPolicyResponse"];
export type SchemaTopupQuoteResponse =
  components["schemas"]["TopupQuoteResponse"];
export type SchemaTranscriptExportFormat =
  components["schemas"]["TranscriptExportFormat"];
export type SchemaTranscriptListResponse =
  components["schemas"]["TranscriptListResponse"];
export type SchemaTranscriptQuotaResponse =
  components["schemas"]["TranscriptQuotaResponse"];
export type SchemaTranscriptResponse =
  components["schemas"]["TranscriptResponse"];
export type SchemaTranscriptSummaryResponse =
  components["schemas"]["TranscriptSummaryResponse"];
export type SchemaTranscriptWordResponse =
  components["schemas"]["TranscriptWordResponse"];
export type SchemaUpdateApiTokenRequest =
  components["schemas"]["UpdateApiTokenRequest"];
export type SchemaUserCaptionPresetsResponse =
  components["schemas"]["UserCaptionPresetsResponse"];
export type SchemaUserChargeWalletRequest =
  components["schemas"]["UserChargeWalletRequest"];
export type SchemaUserEditInfoRequest =
  components["schemas"]["UserEditInfoRequest"];
export type SchemaUserEditInfoResponse =
  components["schemas"]["UserEditInfoResponse"];
export type SchemaUserGetInfoResponse =
  components["schemas"]["UserGetInfoResponse"];
export type SchemaWordEmojiResponse =
  components["schemas"]["WordEmojiResponse"];
export type $defs = Record<string, never>;
export interface operations {
  readonly admin_payment_list_payments: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly amount_min_usdmicro?: number | null;
        readonly amount_max_usdmicro?: number | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly financial_status?:
          | components["schemas"]["PaymentFinancialStatus"]
          | null;
        readonly fulfillment_status?:
          | components["schemas"]["PaymentFulfillmentStatus"]
          | null;
        readonly target_type?: string | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_PaymentsRow_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_payment_report_payments_daily: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly amount_min_usdmicro?: number | null;
        readonly amount_max_usdmicro?: number | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly financial_status?:
          | components["schemas"]["PaymentFinancialStatus"]
          | null;
        readonly fulfillment_status?:
          | components["schemas"]["PaymentFulfillmentStatus"]
          | null;
        readonly target_type?: string | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_payment_report_payments_statuses: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly amount_min_usdmicro?: number | null;
        readonly amount_max_usdmicro?: number | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly financial_status?:
          | components["schemas"]["PaymentFinancialStatus"]
          | null;
        readonly fulfillment_status?:
          | components["schemas"]["PaymentFulfillmentStatus"]
          | null;
        readonly target_type?: string | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_payment_get_payments: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly resource_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["PaymentsRow"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Resource not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_wallet_list_wallets: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly is_active?: boolean | null;
        readonly is_locked?: boolean | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_WalletsRow_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_wallet_list_transactions: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly amount_min_usdmicro?: number | null;
        readonly amount_max_usdmicro?: number | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly wallet_uuid?: string | null;
        readonly type?:
          | components["schemas"]["WalletTransactionTypeEnum"]
          | null;
        readonly source?:
          | components["schemas"]["WalletOperationSourceEnum"]
          | null;
        readonly performed_by_admin_uuid?: string | null;
        readonly direction?: ("credit" | "debit") | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_TransactionsRow_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_wallet_report_transactions_daily: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly amount_min_usdmicro?: number | null;
        readonly amount_max_usdmicro?: number | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly wallet_uuid?: string | null;
        readonly type?:
          | components["schemas"]["WalletTransactionTypeEnum"]
          | null;
        readonly source?:
          | components["schemas"]["WalletOperationSourceEnum"]
          | null;
        readonly performed_by_admin_uuid?: string | null;
        readonly direction?: ("credit" | "debit") | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_wallet_report_transactions_sources: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly amount_min_usdmicro?: number | null;
        readonly amount_max_usdmicro?: number | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly wallet_uuid?: string | null;
        readonly type?:
          | components["schemas"]["WalletTransactionTypeEnum"]
          | null;
        readonly source?:
          | components["schemas"]["WalletOperationSourceEnum"]
          | null;
        readonly performed_by_admin_uuid?: string | null;
        readonly direction?: ("credit" | "debit") | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_wallet_get_wallets: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly resource_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["WalletsRow"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Resource not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_wallet_report_wallets_balances: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly is_active?: boolean | null;
        readonly is_locked?: boolean | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_wallet_report_transactions_directions: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly amount_min_usdmicro?: number | null;
        readonly amount_max_usdmicro?: number | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly wallet_uuid?: string | null;
        readonly type?:
          | components["schemas"]["WalletTransactionTypeEnum"]
          | null;
        readonly source?:
          | components["schemas"]["WalletOperationSourceEnum"]
          | null;
        readonly performed_by_admin_uuid?: string | null;
        readonly direction?: ("credit" | "debit") | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_file_manager_list_files: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly size_min_bytes?: number | null;
        readonly size_max_bytes?: number | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly content_type?: string | null;
        readonly is_public?: boolean | null;
        readonly expired?: boolean | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_FilesRow_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_file_manager_report_files_content_types: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly size_min_bytes?: number | null;
        readonly size_max_bytes?: number | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly content_type?: string | null;
        readonly is_public?: boolean | null;
        readonly expired?: boolean | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_file_manager_report_files_daily: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly size_min_bytes?: number | null;
        readonly size_max_bytes?: number | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly content_type?: string | null;
        readonly is_public?: boolean | null;
        readonly expired?: boolean | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_subscription_list_subscriptions: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly expires_from?: string | null;
        readonly expires_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly plan_uuid?: string | null;
        readonly kind?: components["schemas"]["SubscriptionKind"] | null;
        readonly status?:
          | ("active" | "expired" | "replaced" | "scheduled")
          | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_SubscriptionsRow_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_subscription_report_subscriptions_plans: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly expires_from?: string | null;
        readonly expires_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly plan_uuid?: string | null;
        readonly kind?: components["schemas"]["SubscriptionKind"] | null;
        readonly status?:
          | ("active" | "expired" | "replaced" | "scheduled")
          | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_subscription_report_subscriptions_expirations: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly expires_from?: string | null;
        readonly expires_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly plan_uuid?: string | null;
        readonly kind?: components["schemas"]["SubscriptionKind"] | null;
        readonly status?:
          | ("active" | "expired" | "replaced" | "scheduled")
          | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_subscription_list_plans: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly search?: string | null;
        readonly is_active?: boolean | null;
        readonly is_default?: boolean | null;
        readonly kind?: components["schemas"]["SubscriptionKind"] | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_PlansRow_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_subscription_create_subscription_plan: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["CreateSubscriptionPlanRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["SubscriptionPlanResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_subscription_get_subscriptions: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly resource_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["SubscriptionsRow"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Resource not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_subscription_get_plans: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly plan_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["PlansRow"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Resource not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_subscription_update_subscription_plan: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly plan_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["UpdateSubscriptionPlanRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["SubscriptionPlanResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_subscription_operations: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly actor_uuid?: string | null;
        readonly user_uuid?: string | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_SubscriptionOperationRow_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_task_list_tasks: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly task_type?: components["schemas"]["AiTaskTypeEnum"] | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_TasksRow_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_task_report_tasks_daily: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly task_type?: components["schemas"]["AiTaskTypeEnum"] | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_task_report_tasks_types: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly task_type?: components["schemas"]["AiTaskTypeEnum"] | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_task_messages: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
      };
      readonly header?: never;
      readonly path: {
        readonly task_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_MessageRow_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_task_get_tasks: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly resource_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["TasksRow"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Resource not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_gateway_list_generations: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly status?: components["schemas"]["GenerationStatusEnum"] | null;
        readonly review_reason?:
          | components["schemas"]["GenerationReviewReasonEnum"]
          | null;
        readonly open_only?: boolean;
        readonly model_uuid?: string | null;
        readonly provider_uuid?: string | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_GenerationDetail_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_gateway_get_generation: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly generation_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["GenerationDetail"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_gateway_report_requests_daily: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly status?: components["schemas"]["GenerationStatusEnum"] | null;
        readonly review_reason?:
          | components["schemas"]["GenerationReviewReasonEnum"]
          | null;
        readonly open_only?: boolean;
        readonly model_uuid?: string | null;
        readonly provider_uuid?: string | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_gateway_report_requests_models: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly status?: components["schemas"]["GenerationStatusEnum"] | null;
        readonly review_reason?:
          | components["schemas"]["GenerationReviewReasonEnum"]
          | null;
        readonly open_only?: boolean;
        readonly model_uuid?: string | null;
        readonly provider_uuid?: string | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_gateway_report_requests_providers: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly status?: components["schemas"]["GenerationStatusEnum"] | null;
        readonly review_reason?:
          | components["schemas"]["GenerationReviewReasonEnum"]
          | null;
        readonly open_only?: boolean;
        readonly model_uuid?: string | null;
        readonly provider_uuid?: string | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_gateway_report_requests_statuses: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly status?: components["schemas"]["GenerationStatusEnum"] | null;
        readonly review_reason?:
          | components["schemas"]["GenerationReviewReasonEnum"]
          | null;
        readonly open_only?: boolean;
        readonly model_uuid?: string | null;
        readonly provider_uuid?: string | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_registry_list_models: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly tag?: string | null;
        readonly input_type?:
          | components["schemas"]["AiRegistryModelSupportedTypesEnum"]
          | null;
        readonly output_type?:
          | components["schemas"]["AiRegistryModelSupportedTypesEnum"]
          | null;
        readonly provider_uuid?: string | null;
        readonly resource_uuid?: string | null;
        readonly search?: string | null;
        readonly is_active?: boolean | null;
        readonly model_owner?:
          | components["schemas"]["AiRegistryModelOwnerEnum"]
          | null;
        readonly kind?: ("llm" | "media") | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_ModelsRow_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_registry_create_model: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["AiRegistryModelCreateRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AiRegistryModelDetail"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_registry_report_models_statuses: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly tag?: string | null;
        readonly input_type?:
          | components["schemas"]["AiRegistryModelSupportedTypesEnum"]
          | null;
        readonly output_type?:
          | components["schemas"]["AiRegistryModelSupportedTypesEnum"]
          | null;
        readonly provider_uuid?: string | null;
        readonly resource_uuid?: string | null;
        readonly search?: string | null;
        readonly is_active?: boolean | null;
        readonly model_owner?:
          | components["schemas"]["AiRegistryModelOwnerEnum"]
          | null;
        readonly kind?: ("llm" | "media") | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_registry_list_providers: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly search?: string | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_ProvidersRow_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_registry_create_provider: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["AiRegistryProviderCreateRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AiRegistryProviderDetail"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_user_list_users: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly is_active?: boolean | null;
        readonly is_verified?: boolean | null;
        readonly role?: ("user" | "admin" | "superadmin") | null;
        readonly plan_uuid?: string | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_UsersRow_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_users_hard_delete_user: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["SuperadminDeleteUserRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 204: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_user_report_users_daily: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly is_active?: boolean | null;
        readonly is_verified?: boolean | null;
        readonly role?: ("user" | "admin" | "superadmin") | null;
        readonly plan_uuid?: string | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_user_report_users_statuses: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly is_active?: boolean | null;
        readonly is_verified?: boolean | null;
        readonly role?: ("user" | "admin" | "superadmin") | null;
        readonly plan_uuid?: string | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_user_get_users: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly resource_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["UsersRow"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Resource not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_user_report_users_verification: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly is_active?: boolean | null;
        readonly is_verified?: boolean | null;
        readonly role?: ("user" | "admin" | "superadmin") | null;
        readonly plan_uuid?: string | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_auth_list_tokens: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly status?: ("active" | "revoked" | "expired") | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_TokensRow_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_auth_report_tokens_api_tokens: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly search?: string | null;
        readonly status?: ("active" | "revoked" | "expired") | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_auth_search_sessions: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly status?: ("active" | "revoked" | "expired") | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_SessionsRow_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_auth_report_sessions_sessions: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly resource_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly status?: ("active" | "revoked" | "expired") | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AdminReportBucket_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_auth_identity: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminIdentityResponse"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  readonly admin_auth_audit_events: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: components["schemas"]["AdminSort"];
        readonly created_from?: string | null;
        readonly created_to?: string | null;
        readonly actor_uuid?: string | null;
        readonly user_uuid?: string | null;
        readonly action?: string | null;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPage_AuditRow_"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_auth_list_sessions: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
      };
      readonly header?: never;
      readonly path: {
        readonly user_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminSessionListResponse"];
        };
      };
      /** @description Invalid or revoked access session */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Current role cannot manage this user */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description User or owned session not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_auth_revoke_sessions: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly user_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: {
      readonly content: {
        readonly "application/json":
          | components["schemas"]["AdminReasonRequest"]
          | null;
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 204: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Invalid or revoked access session */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Current role cannot manage this user */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description User or owned session not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_auth_revoke_session: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly user_uuid: string;
        readonly session_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: {
      readonly content: {
        readonly "application/json":
          | components["schemas"]["AdminReasonRequest"]
          | null;
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 204: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Invalid or revoked access session */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Current role cannot manage this user */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description User or owned session not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_auth_ban_user: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly user_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: {
      readonly content: {
        readonly "application/json":
          | components["schemas"]["AdminReasonRequest"]
          | null;
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 204: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Invalid or revoked access session */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Current role cannot manage this user */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description User or owned session not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_auth_unban_user: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly user_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: {
      readonly content: {
        readonly "application/json":
          | components["schemas"]["AdminReasonRequest"]
          | null;
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 204: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Invalid or revoked access session */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Current role cannot manage this user */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description User or owned session not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_auth_revoke_api_token: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly token_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 204: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Live administrator session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Insufficient current role */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Token not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_auth_test_sms: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["SmsTestRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 202: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["SmsTestResponse"];
        };
      };
      /** @description Invalid or revoked access session */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
      /** @description Send budget exhausted; retry after the Retry-After header */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unable to queue the SMS test */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  readonly admin_subscription_activate_user_subscription: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly "Idempotency-Key": string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["ActivateUserSubscriptionRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["UserSubscriptionResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_subscription_deactivate_user_subscription: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly "Idempotency-Key": string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["DeactivateUserSubscriptionRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["UserSubscriptionResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_studio_list_caption_presets: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["CaptionPresetListResponse"];
        };
      };
    };
  };
  readonly admin_studio_create_caption_preset: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["SaveAdminCaptionPresetRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["CaptionPresetResponse"];
        };
      };
      /** @description Unprocessable Content */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
        };
      };
    };
  };
  readonly admin_studio_reorder_caption_presets: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["CaptionPresetOrderRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["CaptionPresetListResponse"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
        };
      };
      /** @description Unprocessable Content */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
        };
      };
    };
  };
  readonly admin_studio_update_caption_preset: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly preset_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["SaveAdminCaptionPresetRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["CaptionPresetResponse"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
        };
      };
      /** @description Unprocessable Content */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
        };
      };
    };
  };
  readonly admin_studio_delete_caption_preset: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly preset_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 204: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_wallet_get_topup_policy: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminTopupPolicyResponse"];
        };
      };
    };
  };
  readonly admin_wallet_update_topup_policy: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["UpdateTopupPolicyRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminTopupPolicyResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_wallets_get_wallet_transactions: {
    readonly parameters: {
      readonly query: {
        readonly user_uuid: string;
        readonly type?:
          | components["schemas"]["WalletTransactionTypeEnum"]
          | null;
        readonly source?:
          | components["schemas"]["WalletOperationSourceEnum"]
          | null;
        readonly offset?: number;
        readonly limit?: number;
      };
      readonly header?: never;
      readonly path: {
        readonly wallet_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["GetWalletTransactionsResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_wallets_charge_wallet: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly "Idempotency-Key": string;
      };
      readonly path: {
        readonly wallet_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["ChargeWalletRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["CreateWalletTransactionResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_exchange_rate_refresh: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["CurrencyExchangeRateRefreshResponse"];
        };
      };
    };
  };
  readonly admin_exchange_rate_latest: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["CurrencyExchangeRateRefreshResponse"];
        };
      };
    };
  };
  readonly admin_file_manager_get_file: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly file_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["FileManagerAdminFileResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_file_manager_delete_file: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly file_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["FileManagerAdminFileResponse"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
        };
      };
    };
  };
  readonly admin_file_manager_update_file: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly file_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["FileManagerAdminUpdateFileRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["FileManagerAdminFileResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_file_manager_delete_bulk_files: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["FileManagerAdminDeleteBulkRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["FileManagerAdminDeleteBulkResponse"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
        };
      };
    };
  };
  readonly admin_file_preview: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly file_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["FileManagerPresignedUrlsResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_task_check_user_task_result: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly user_uuid: string;
        readonly task_message_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AiTaskMessageResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_gateway_generation_external_task: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly generation_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["GenerationExternalTaskRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["GenerationReviewResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_gateway_generation_set_cost: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly generation_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["GenerationSetCostRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["GenerationReviewResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_gateway_generation_fail: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly generation_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["GenerationActionRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["GenerationReviewResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_registry_get_provider: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly ai_provider_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AiRegistryProviderDetail"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_registry_update_provider: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly ai_provider_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["AiRegistryProviderUpdateRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AiRegistryProviderDetail"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_registry_get_model: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly ai_model_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AiRegistryModelDetail"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_registry_update_model: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly ai_model_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["AiRegistryModelUpdateRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AiRegistryModelDetail"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_registry_add_provider_to_model: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly ai_model_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["AiRegistryModelProviderLinkCreateRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AiRegistryModelDetail"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_ai_registry_reorder_models: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["AiRegistryModelOrderRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 204: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unprocessable Content */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
        };
      };
    };
  };
  readonly admin_ai_registry_reorder_model_providers: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly ai_model_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["AiRegistryModelProviderOrderRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AiRegistryModelDetail"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
        };
      };
      /** @description Unprocessable Content */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
        };
      };
    };
  };
  readonly admin_ai_registry_update_provider_link: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly ai_model_uuid: string;
        readonly ai_provider_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["AiRegistryModelProviderLinkUpdateRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AiRegistryModelDetail"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_llm_gateway_import_model_route: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["ModelImportSchema"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ModelImportResultSchema"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["LlmErrorResponse"];
        };
      };
      /** @description Unprocessable Content */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["LlmErrorResponse"];
        };
      };
    };
  };
  readonly admin_llm_gateway_list_link_pricing_route: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly ai_model_id: number;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": readonly components["schemas"]["LinkPricingEntrySchema"][];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_llm_gateway_set_link_pricing_route: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly link_id: number;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["LinkPricingSchema"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 204: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["LlmErrorResponse"];
        };
      };
      /** @description Unprocessable Content */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["LlmErrorResponse"];
        };
      };
    };
  };
  readonly admin_llm_gateway_clear_link_pricing_route: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly link_id: number;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 204: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["LlmErrorResponse"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly admin_llm_gateway_usage_report_route: {
    readonly parameters: {
      readonly query?: {
        readonly days?: number;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["LlmUsageReportSchema"];
        };
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly auth_login: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["LoginRequest"];
      };
    };
    readonly responses: {
      /** @description Access token; refresh token is set in a Secure HttpOnly cookie. */
      readonly 200: {
        headers: {
          readonly "X-CSRF-TOKEN"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AccessTokenResponse"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
      /** @description Rate limit exceeded */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  readonly auth_csrf: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["CsrfResponse"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  readonly auth_refresh: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        /** @description CSRF value from login/refresh response header or GET /auth/csrf. */
        readonly "X-CSRF-TOKEN": string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Access token; refresh token is set in a Secure HttpOnly cookie. */
      readonly 200: {
        headers: {
          readonly "X-CSRF-TOKEN"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AccessTokenResponse"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  readonly auth_logout: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        /** @description CSRF value from login/refresh response header or GET /auth/csrf. */
        readonly "X-CSRF-TOKEN": string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 204: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  readonly auth_logout_all: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 204: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Rate limit exceeded */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  readonly auth_registration_challenge: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["RegistrationChallengeRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ChallengeResponse"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
      /** @description Rate limit exceeded */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  readonly auth_register: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["RegistrationRequest"];
      };
    };
    readonly responses: {
      /** @description Access token; refresh token is set in a Secure HttpOnly cookie. */
      readonly 201: {
        headers: {
          readonly "X-CSRF-TOKEN"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AccessTokenResponse"];
        };
      };
      /** @description Invalid challenge or code */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
      /** @description Rate limit exceeded */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  readonly auth_challenge_resend: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly challenge_id: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ChallengeResponse"];
        };
      };
      /** @description Invalid challenge or code */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
      /** @description Rate limit exceeded */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  readonly auth_password_reset_challenge: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["PasswordResetChallengeRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ChallengeResponse"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
      /** @description Rate limit exceeded */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  readonly auth_password_reset: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["PasswordResetRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 204: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Invalid challenge or code */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
      /** @description Rate limit exceeded */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  readonly auth_password_change: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["PasswordChangeRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 204: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
      /** @description Rate limit exceeded */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  readonly auth_start: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["AuthStartRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AuthStartResponse"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
      /** @description Rate limit exceeded */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  readonly auth_list_api_tokens: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApiTokenListResponse"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Owned token not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly auth_create_api_token: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["CreateApiTokenRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["CreatedApiTokenResponse"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Owned token not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Maximum 20 active tokens */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
      /** @description Current plan must grant every non-PAYG requested scope */
      readonly 426: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
    };
  };
  readonly auth_revoke_api_token: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly token_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Successful Response */
      readonly 204: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Owned token not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
  readonly auth_update_api_token: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly token_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["UpdateApiTokenRequest"];
      };
    };
    readonly responses: {
      /** @description Successful Response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ApiTokenResponse"];
        };
      };
      /** @description Live browser session required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Owned token not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Validation Error */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["HTTPValidationError"];
        };
      };
    };
  };
}
type FlattenedDeepRequired<T> = {
  [K in keyof T]-?: FlattenedDeepRequired<
    T[K] extends unknown[] | undefined | null
      ? Extract<T[K], unknown[]>[number]
      : T[K]
  >;
};
type ReadonlyArray<T> = [Exclude<T, undefined>] extends [unknown[]]
  ? Readonly<Exclude<T, undefined>>
  : Readonly<Exclude<T, undefined>[]>;
export const pathsApiAdminV1WalletTransactionsGetParametersQueryDirectionAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet-transactions"]["get"]["parameters"]["query"]["direction"]
> = ["credit", "debit"];
export const pathsApiAdminV1WalletReportsDailyGetParametersQueryDirectionAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/daily"]["get"]["parameters"]["query"]["direction"]
> = ["credit", "debit"];
export const pathsApiAdminV1WalletReportsSourcesGetParametersQueryDirectionAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/sources"]["get"]["parameters"]["query"]["direction"]
> = ["credit", "debit"];
export const pathsApiAdminV1WalletReportsDirectionsGetParametersQueryDirectionAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/directions"]["get"]["parameters"]["query"]["direction"]
> = ["credit", "debit"];
export const pathsApiAdminV1SubscriptionsGetParametersQueryStatusAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/subscriptions"]["get"]["parameters"]["query"]["status"]
> = ["active", "expired", "replaced", "scheduled"];
export const pathsApiAdminV1SubscriptionReportsPlansGetParametersQueryStatusAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/subscription/reports/plans"]["get"]["parameters"]["query"]["status"]
> = ["active", "expired", "replaced", "scheduled"];
export const pathsApiAdminV1SubscriptionReportsExpirationsGetParametersQueryStatusAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/subscription/reports/expirations"]["get"]["parameters"]["query"]["status"]
> = ["active", "expired", "replaced", "scheduled"];
export const pathsApiAdminV1AiRegistryModelsGetParametersQueryKindAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-registry/models"]["get"]["parameters"]["query"]["kind"]
> = ["llm", "media"];
export const pathsApiAdminV1AiRegistryReportsStatusesGetParametersQueryKindAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-registry/reports/statuses"]["get"]["parameters"]["query"]["kind"]
> = ["llm", "media"];
export const pathsApiAdminV1UsersGetParametersQueryRoleAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/users"]["get"]["parameters"]["query"]["role"]
> = ["user", "admin", "superadmin"];
export const pathsApiAdminV1UsersReportsDailyGetParametersQueryRoleAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/users/reports/daily"]["get"]["parameters"]["query"]["role"]
> = ["user", "admin", "superadmin"];
export const pathsApiAdminV1UsersReportsStatusesGetParametersQueryRoleAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/users/reports/statuses"]["get"]["parameters"]["query"]["role"]
> = ["user", "admin", "superadmin"];
export const pathsApiAdminV1UsersReportsVerificationGetParametersQueryRoleAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/users/reports/verification"]["get"]["parameters"]["query"]["role"]
> = ["user", "admin", "superadmin"];
export const pathsApiAdminV1AuthApiTokensGetParametersQueryStatusAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/auth/api-tokens"]["get"]["parameters"]["query"]["status"]
> = ["active", "revoked", "expired"];
export const pathsApiAdminV1AuthReportsApiTokensGetParametersQueryStatusAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/auth/reports/api-tokens"]["get"]["parameters"]["query"]["status"]
> = ["active", "revoked", "expired"];
export const pathsApiAdminV1AuthSessionsGetParametersQueryStatusAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/auth/sessions"]["get"]["parameters"]["query"]["status"]
> = ["active", "revoked", "expired"];
export const pathsApiAdminV1AuthReportsSessionsGetParametersQueryStatusAnyOf0Values: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/auth/reports/sessions"]["get"]["parameters"]["query"]["status"]
> = ["active", "revoked", "expired"];
export const adminSortValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["AdminSort"]
> = ["-created_at", "created_at"];
export const aiRegistryModelOwnerEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["AiRegistryModelOwnerEnum"]
> = [
  "ALIBABA",
  "OPEN_AI",
  "GOOGLE",
  "BLACK_FOREST_LABS",
  "K_LING_AI",
  "BRIA",
  "BYTE_DANCE",
  "HEYGEN",
  "IMAGINE_ART",
  "LIGHT_TICKS",
  "MID_JOURNEY",
  "META",
  "MINI_MAX",
  "PIX_VERSE",
  "PRUNA_AI",
  "RUNWAY",
  "SOURCE_FUL",
  "VIDU",
  "IDEOGRAM",
  "X_AI",
  "ANTHROPIC",
];
export const aiRegistryModelSupportedTypesEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["AiRegistryModelSupportedTypesEnum"]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const aiRegistryProviderNameEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["AiRegistryProviderNameEnum"]
> = ["RUNWARE", "AIMLAPI", "KIE", "OPENAI", "GOOGLE", "OPENROUTER"];
export const aiRegistryProviderUnavailableReasonEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["AiRegistryProviderUnavailableReasonEnum"]
> = ["OUT_OF_CREDIT", "AUTH_FAILED"];
export const aiTaskMessageStatusEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["AiTaskMessageStatusEnum"]
> = ["PENDING", "IN_PROGRESS", "SUCCESS", "FAILED"];
export const aiTaskRuleEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["AiTaskRuleEnum"]
> = ["SYSTEM", "USER", "ASSISTANT", "TOOL", "FUNCTION", "INLINE"];
export const aiTaskTypeEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["AiTaskTypeEnum"]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const animatorTriggerValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Animator"]["trigger"]
> = ["enter", "exit", "active", "loop"];
export const animatorFromValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Animator"]["from"]
> = ["page", "word"];
export const animatorEaseValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Animator"]["ease"]
> = [
  "linear",
  "power2.out",
  "power3.out",
  "power2.inOut",
  "back.out",
  "bounce.out",
  "elastic.out",
  "expo.out",
  "sine.inOut",
];
export const animatorAfterValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Animator"]["after"]
> = ["revert", "keep"];
export const applicationErrorCodeValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["ApplicationErrorCode"]
> = [
  900, 901, 902, 999, 1000, 1100, 1103, 1104, 1106, 1107, 1108, 1109, 1200,
  1201, 1202, 1203, 1204, 1205, 1206, 1300, 1301, 1302, 1303, 1304, 1305, 1306,
  1307, 1308, 1309, 1310, 1400, 1401, 1402, 1500, 1501, 1502, 1503, 1504, 1505,
  1506, 1507, 1600, 1601, 1602, 1603, 1604, 1605, 1700, 1701, 1702, 1800, 1801,
  1802, 1803, 1804, 1805, 1806, 1807, 1808, 1810, 1811, 1812, 1813, 1814, 1815,
  1816, 1900, 1901, 1904, 1906, 1907, 1908, 1909, 1910, 1911, 1912, 1913, 1914,
  1915,
];
export const currencyUnitEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["CurrencyUnitEnum"]
> = ["USD", "IRR", "USDMICRO"];
export const decorationKindValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Decoration"]["kind"]
> = [
  "pill",
  "underline",
  "marker",
  "wipe",
  "frame",
  "strike",
  "squiggle",
  "circle",
  "sparkle",
  "shine",
  "progress",
];
export const decorationRevealValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Decoration"]["reveal"]
> = ["fade", "sweep"];
export const generationFailureActionEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["GenerationFailureActionEnum"]
> = ["MODIFY_INPUT", "RETRY_LATER", "RETRY_NOW", "CONTACT_SUPPORT"];
export const generationFailureReasonEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["GenerationFailureReasonEnum"]
> = [
  "CONTENT_POLICY",
  "INVALID_INPUT",
  "RATE_LIMITED",
  "PROVIDER_UNAVAILABLE",
  "PROVIDER_TIMEOUT",
  "PROVIDER_OUT_OF_CREDIT",
  "PROVIDER_AUTH_FAILED",
  "PLATFORM_CONFIGURATION",
  "PROVIDER_FAILED",
  "INTERNAL",
  "OPERATOR",
];
export const generationReviewReasonEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["GenerationReviewReasonEnum"]
> = ["COST_UNRESOLVED", "RESULT_UNREADABLE"];
export const generationStatusEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["GenerationStatusEnum"]
> = [
  "PENDING",
  "SUBMITTING",
  "WAITING_RESULT",
  "PROCESSING_OUTPUT",
  "COMPLETED",
  "FAILED",
  "NEEDS_REVIEW",
];
export const layoutAnchorValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Layout"]["anchor"]
> = ["top", "middle", "bottom"];
export const layoutPagingValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Layout"]["paging"]
> = ["word", "sentence", "auto"];
export const layoutSafeZoneValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Layout"]["safeZone"]
> = ["none", "reels"];
export const llmProtocolEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["LlmProtocolEnum"]
> = ["openai_chat", "anthropic_messages"];
export const paymentFinancialStatusValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["PaymentFinancialStatus"]
> = ["PENDING", "SUCCEEDED", "CLOSED"];
export const paymentFulfillmentStatusValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["PaymentFulfillmentStatus"]
> = ["NOT_READY", "PENDING", "SUCCEEDED", "NEEDS_REVIEW"];
export const plansRowKindValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["PlansRow"]["kind"]
> = ["core", "caption"];
export const roleRuleWhenValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["RoleRule"]["when"]
> = ["number", "longest", "last"];
export const selectorScopeValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Selector"]["scope"]
> = ["page", "line", "word", "char"];
export const selectorPositionValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Selector"]["position"]
> = ["any", "first", "last", "odd", "even"];
export const subscriptionKindValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["SubscriptionKind"]
> = ["core", "caption"];
export const subscriptionsRowKindValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["SubscriptionsRow"]["kind"]
> = ["core", "caption"];
export const supportedCurrencyValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["SupportedCurrency"]
> = ["IRR"];
export const textAlignValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Text"]["align"]
> = ["center", "left", "right"];
export const walletOperationSourceEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["WalletOperationSourceEnum"]
> = [
  "admin",
  "ai_gateway_request",
  "ai_task_message",
  "llm_gateway_request",
  "subscription",
];
export const walletTransactionTypeEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["WalletTransactionTypeEnum"]
> = ["DEPOSIT", "WITHDRAW", "REFUND"];
export const wordStateValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["WordState"]
> = ["upcoming", "active", "spoken"];
export const fileManagerMediaMetadataResponseKindValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["FileManagerMediaMetadataResponse"]["kind"]
> = ["image", "video", "audio"];
export const highlightDensityValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["HighlightDensity"]
> = ["low", "medium", "high"];
export const llmRequestStatusEnumValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["LlmRequestStatusEnum"]
> = ["RESERVED", "SETTLED", "RELEASED"];
export const machineScopeValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["MachineScope"]
> = [
  "ai_registry:read",
  "ai_task:read",
  "ai_task:write",
  "file_manager:read",
  "file_manager:write",
  "llm_gateway:write",
  "studio:read",
  "studio:write",
];
export const passwordStepResponseNext_stepValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["PasswordStepResponse"]["next_step"]
> = ["password"];
export const paymentExecutionStatusValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["PaymentExecutionStatus"]
> = ["PENDING", "SUCCEEDED", "FAILED", "EXPIRED"];
export const registrationStepResponseNext_stepValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["RegistrationStepResponse"]["next_step"]
> = ["registration"];
export const studioTranscriptLanguageValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["StudioTranscriptLanguage"]
> = ["auto", "en", "fa"];
export const studioTranscriptQuotaStatusValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["StudioTranscriptQuotaStatus"]
> = ["OK", "LOW", "LAST", "REACHED"];
export const studioTranscriptStatusValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["StudioTranscriptStatus"]
> = ["PROCESSING", "COMPLETED", "FAILED"];
export const transcriptExportFormatValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["TranscriptExportFormat"]
> = ["srt", "vtt"];

export const AdminSortMap = {
  "-created_at": "-created_at",
  created_at: "created_at",
} as const;
export type AdminSortKey = keyof typeof AdminSortMap;
export type AdminSortValue = (typeof AdminSortMap)[AdminSortKey];

export const AiRegistryModelOwnerEnumMap = {
  ALIBABA: "ALIBABA",
  OPEN_AI: "OPEN_AI",
  GOOGLE: "GOOGLE",
  BLACK_FOREST_LABS: "BLACK_FOREST_LABS",
  K_LING_AI: "K_LING_AI",
  BRIA: "BRIA",
  BYTE_DANCE: "BYTE_DANCE",
  HEYGEN: "HEYGEN",
  IMAGINE_ART: "IMAGINE_ART",
  LIGHT_TICKS: "LIGHT_TICKS",
  MID_JOURNEY: "MID_JOURNEY",
  META: "META",
  MINI_MAX: "MINI_MAX",
  PIX_VERSE: "PIX_VERSE",
  PRUNA_AI: "PRUNA_AI",
  RUNWAY: "RUNWAY",
  SOURCE_FUL: "SOURCE_FUL",
  VIDU: "VIDU",
  IDEOGRAM: "IDEOGRAM",
  X_AI: "X_AI",
  ANTHROPIC: "ANTHROPIC",
} as const;
export type AiRegistryModelOwnerEnumKey =
  keyof typeof AiRegistryModelOwnerEnumMap;
export type AiRegistryModelOwnerEnumValue =
  (typeof AiRegistryModelOwnerEnumMap)[AiRegistryModelOwnerEnumKey];

export const AiRegistryModelSupportedTypesEnumMap = {
  TEXT: "TEXT",
  IMAGE: "IMAGE",
  AUDIO: "AUDIO",
  VIDEO: "VIDEO",
} as const;
export type AiRegistryModelSupportedTypesEnumKey =
  keyof typeof AiRegistryModelSupportedTypesEnumMap;
export type AiRegistryModelSupportedTypesEnumValue =
  (typeof AiRegistryModelSupportedTypesEnumMap)[AiRegistryModelSupportedTypesEnumKey];

export const AiRegistryProviderNameEnumMap = {
  RUNWARE: "RUNWARE",
  AIMLAPI: "AIMLAPI",
  KIE: "KIE",
  OPENAI: "OPENAI",
  GOOGLE: "GOOGLE",
  OPENROUTER: "OPENROUTER",
} as const;
export type AiRegistryProviderNameEnumKey =
  keyof typeof AiRegistryProviderNameEnumMap;
export type AiRegistryProviderNameEnumValue =
  (typeof AiRegistryProviderNameEnumMap)[AiRegistryProviderNameEnumKey];

export const AiRegistryProviderUnavailableReasonEnumMap = {
  OUT_OF_CREDIT: "OUT_OF_CREDIT",
  AUTH_FAILED: "AUTH_FAILED",
} as const;
export type AiRegistryProviderUnavailableReasonEnumKey =
  keyof typeof AiRegistryProviderUnavailableReasonEnumMap;
export type AiRegistryProviderUnavailableReasonEnumValue =
  (typeof AiRegistryProviderUnavailableReasonEnumMap)[AiRegistryProviderUnavailableReasonEnumKey];

export const AiTaskMessageStatusEnumMap = {
  PENDING: "PENDING",
  IN_PROGRESS: "IN_PROGRESS",
  SUCCESS: "SUCCESS",
  FAILED: "FAILED",
} as const;
export type AiTaskMessageStatusEnumKey =
  keyof typeof AiTaskMessageStatusEnumMap;
export type AiTaskMessageStatusEnumValue =
  (typeof AiTaskMessageStatusEnumMap)[AiTaskMessageStatusEnumKey];

export const AiTaskRuleEnumMap = {
  SYSTEM: "SYSTEM",
  USER: "USER",
  ASSISTANT: "ASSISTANT",
  TOOL: "TOOL",
  FUNCTION: "FUNCTION",
  INLINE: "INLINE",
} as const;
export type AiTaskRuleEnumKey = keyof typeof AiTaskRuleEnumMap;
export type AiTaskRuleEnumValue = (typeof AiTaskRuleEnumMap)[AiTaskRuleEnumKey];

export const AiTaskTypeEnumMap = {
  TEXT: "TEXT",
  IMAGE: "IMAGE",
  AUDIO: "AUDIO",
  VIDEO: "VIDEO",
} as const;
export type AiTaskTypeEnumKey = keyof typeof AiTaskTypeEnumMap;
export type AiTaskTypeEnumValue = (typeof AiTaskTypeEnumMap)[AiTaskTypeEnumKey];

export const ApplicationErrorCodeMap = {
  900: 900,
  901: 901,
  902: 902,
  999: 999,
  1000: 1000,
  1100: 1100,
  1103: 1103,
  1104: 1104,
  1106: 1106,
  1107: 1107,
  1108: 1108,
  1109: 1109,
  1200: 1200,
  1201: 1201,
  1202: 1202,
  1203: 1203,
  1204: 1204,
  1205: 1205,
  1206: 1206,
  1300: 1300,
  1301: 1301,
  1302: 1302,
  1303: 1303,
  1304: 1304,
  1305: 1305,
  1306: 1306,
  1307: 1307,
  1308: 1308,
  1309: 1309,
  1310: 1310,
  1400: 1400,
  1401: 1401,
  1402: 1402,
  1500: 1500,
  1501: 1501,
  1502: 1502,
  1503: 1503,
  1504: 1504,
  1505: 1505,
  1506: 1506,
  1507: 1507,
  1600: 1600,
  1601: 1601,
  1602: 1602,
  1603: 1603,
  1604: 1604,
  1605: 1605,
  1700: 1700,
  1701: 1701,
  1702: 1702,
  1800: 1800,
  1801: 1801,
  1802: 1802,
  1803: 1803,
  1804: 1804,
  1805: 1805,
  1806: 1806,
  1807: 1807,
  1808: 1808,
  1810: 1810,
  1811: 1811,
  1812: 1812,
  1813: 1813,
  1814: 1814,
  1815: 1815,
  1816: 1816,
  1900: 1900,
  1901: 1901,
  1904: 1904,
  1906: 1906,
  1907: 1907,
  1908: 1908,
  1909: 1909,
  1910: 1910,
  1911: 1911,
  1912: 1912,
  1913: 1913,
  1914: 1914,
  1915: 1915,
} as const;
export type ApplicationErrorCodeKey = keyof typeof ApplicationErrorCodeMap;
export type ApplicationErrorCodeValue =
  (typeof ApplicationErrorCodeMap)[ApplicationErrorCodeKey];

export const CurrencyUnitEnumMap = {
  USD: "USD",
  IRR: "IRR",
  USDMICRO: "USDMICRO",
} as const;
export type CurrencyUnitEnumKey = keyof typeof CurrencyUnitEnumMap;
export type CurrencyUnitEnumValue =
  (typeof CurrencyUnitEnumMap)[CurrencyUnitEnumKey];

export const GenerationFailureActionEnumMap = {
  MODIFY_INPUT: "MODIFY_INPUT",
  RETRY_LATER: "RETRY_LATER",
  RETRY_NOW: "RETRY_NOW",
  CONTACT_SUPPORT: "CONTACT_SUPPORT",
} as const;
export type GenerationFailureActionEnumKey =
  keyof typeof GenerationFailureActionEnumMap;
export type GenerationFailureActionEnumValue =
  (typeof GenerationFailureActionEnumMap)[GenerationFailureActionEnumKey];

export const GenerationFailureReasonEnumMap = {
  CONTENT_POLICY: "CONTENT_POLICY",
  INVALID_INPUT: "INVALID_INPUT",
  RATE_LIMITED: "RATE_LIMITED",
  PROVIDER_UNAVAILABLE: "PROVIDER_UNAVAILABLE",
  PROVIDER_TIMEOUT: "PROVIDER_TIMEOUT",
  PROVIDER_OUT_OF_CREDIT: "PROVIDER_OUT_OF_CREDIT",
  PROVIDER_AUTH_FAILED: "PROVIDER_AUTH_FAILED",
  PLATFORM_CONFIGURATION: "PLATFORM_CONFIGURATION",
  PROVIDER_FAILED: "PROVIDER_FAILED",
  INTERNAL: "INTERNAL",
  OPERATOR: "OPERATOR",
} as const;
export type GenerationFailureReasonEnumKey =
  keyof typeof GenerationFailureReasonEnumMap;
export type GenerationFailureReasonEnumValue =
  (typeof GenerationFailureReasonEnumMap)[GenerationFailureReasonEnumKey];

export const GenerationReviewReasonEnumMap = {
  COST_UNRESOLVED: "COST_UNRESOLVED",
  RESULT_UNREADABLE: "RESULT_UNREADABLE",
} as const;
export type GenerationReviewReasonEnumKey =
  keyof typeof GenerationReviewReasonEnumMap;
export type GenerationReviewReasonEnumValue =
  (typeof GenerationReviewReasonEnumMap)[GenerationReviewReasonEnumKey];

export const GenerationStatusEnumMap = {
  PENDING: "PENDING",
  SUBMITTING: "SUBMITTING",
  WAITING_RESULT: "WAITING_RESULT",
  PROCESSING_OUTPUT: "PROCESSING_OUTPUT",
  COMPLETED: "COMPLETED",
  FAILED: "FAILED",
  NEEDS_REVIEW: "NEEDS_REVIEW",
} as const;
export type GenerationStatusEnumKey = keyof typeof GenerationStatusEnumMap;
export type GenerationStatusEnumValue =
  (typeof GenerationStatusEnumMap)[GenerationStatusEnumKey];

export const LlmProtocolEnumMap = {
  openai_chat: "openai_chat",
  anthropic_messages: "anthropic_messages",
} as const;
export type LlmProtocolEnumKey = keyof typeof LlmProtocolEnumMap;
export type LlmProtocolEnumValue =
  (typeof LlmProtocolEnumMap)[LlmProtocolEnumKey];

export const PaymentFinancialStatusMap = {
  PENDING: "PENDING",
  SUCCEEDED: "SUCCEEDED",
  CLOSED: "CLOSED",
} as const;
export type PaymentFinancialStatusKey = keyof typeof PaymentFinancialStatusMap;
export type PaymentFinancialStatusValue =
  (typeof PaymentFinancialStatusMap)[PaymentFinancialStatusKey];

export const PaymentFulfillmentStatusMap = {
  NOT_READY: "NOT_READY",
  PENDING: "PENDING",
  SUCCEEDED: "SUCCEEDED",
  NEEDS_REVIEW: "NEEDS_REVIEW",
} as const;
export type PaymentFulfillmentStatusKey =
  keyof typeof PaymentFulfillmentStatusMap;
export type PaymentFulfillmentStatusValue =
  (typeof PaymentFulfillmentStatusMap)[PaymentFulfillmentStatusKey];

export const SubscriptionKindMap = {
  core: "core",
  caption: "caption",
} as const;
export type SubscriptionKindKey = keyof typeof SubscriptionKindMap;
export type SubscriptionKindValue =
  (typeof SubscriptionKindMap)[SubscriptionKindKey];

export const SupportedCurrencyMap = {
  IRR: "IRR",
} as const;
export type SupportedCurrencyKey = keyof typeof SupportedCurrencyMap;
export type SupportedCurrencyValue =
  (typeof SupportedCurrencyMap)[SupportedCurrencyKey];

export const WalletOperationSourceEnumMap = {
  admin: "admin",
  ai_gateway_request: "ai_gateway_request",
  ai_task_message: "ai_task_message",
  llm_gateway_request: "llm_gateway_request",
  subscription: "subscription",
} as const;
export type WalletOperationSourceEnumKey =
  keyof typeof WalletOperationSourceEnumMap;
export type WalletOperationSourceEnumValue =
  (typeof WalletOperationSourceEnumMap)[WalletOperationSourceEnumKey];

export const WalletTransactionTypeEnumMap = {
  DEPOSIT: "DEPOSIT",
  WITHDRAW: "WITHDRAW",
  REFUND: "REFUND",
} as const;
export type WalletTransactionTypeEnumKey =
  keyof typeof WalletTransactionTypeEnumMap;
export type WalletTransactionTypeEnumValue =
  (typeof WalletTransactionTypeEnumMap)[WalletTransactionTypeEnumKey];

export const WordStateMap = {
  upcoming: "upcoming",
  active: "active",
  spoken: "spoken",
} as const;
export type WordStateKey = keyof typeof WordStateMap;
export type WordStateValue = (typeof WordStateMap)[WordStateKey];

export const HighlightDensityMap = {
  low: "low",
  medium: "medium",
  high: "high",
} as const;
export type HighlightDensityKey = keyof typeof HighlightDensityMap;
export type HighlightDensityValue =
  (typeof HighlightDensityMap)[HighlightDensityKey];

export const LlmRequestStatusEnumMap = {
  RESERVED: "RESERVED",
  SETTLED: "SETTLED",
  RELEASED: "RELEASED",
} as const;
export type LlmRequestStatusEnumKey = keyof typeof LlmRequestStatusEnumMap;
export type LlmRequestStatusEnumValue =
  (typeof LlmRequestStatusEnumMap)[LlmRequestStatusEnumKey];

export const MachineScopeMap = {
  "ai_registry:read": "ai_registry:read",
  "ai_task:read": "ai_task:read",
  "ai_task:write": "ai_task:write",
  "file_manager:read": "file_manager:read",
  "file_manager:write": "file_manager:write",
  "llm_gateway:write": "llm_gateway:write",
  "studio:read": "studio:read",
  "studio:write": "studio:write",
} as const;
export type MachineScopeKey = keyof typeof MachineScopeMap;
export type MachineScopeValue = (typeof MachineScopeMap)[MachineScopeKey];

export const PaymentExecutionStatusMap = {
  PENDING: "PENDING",
  SUCCEEDED: "SUCCEEDED",
  FAILED: "FAILED",
  EXPIRED: "EXPIRED",
} as const;
export type PaymentExecutionStatusKey = keyof typeof PaymentExecutionStatusMap;
export type PaymentExecutionStatusValue =
  (typeof PaymentExecutionStatusMap)[PaymentExecutionStatusKey];

export const StudioTranscriptLanguageMap = {
  auto: "auto",
  en: "en",
  fa: "fa",
} as const;
export type StudioTranscriptLanguageKey =
  keyof typeof StudioTranscriptLanguageMap;
export type StudioTranscriptLanguageValue =
  (typeof StudioTranscriptLanguageMap)[StudioTranscriptLanguageKey];

export const StudioTranscriptQuotaStatusMap = {
  OK: "OK",
  LOW: "LOW",
  LAST: "LAST",
  REACHED: "REACHED",
} as const;
export type StudioTranscriptQuotaStatusKey =
  keyof typeof StudioTranscriptQuotaStatusMap;
export type StudioTranscriptQuotaStatusValue =
  (typeof StudioTranscriptQuotaStatusMap)[StudioTranscriptQuotaStatusKey];

export const StudioTranscriptStatusMap = {
  PROCESSING: "PROCESSING",
  COMPLETED: "COMPLETED",
  FAILED: "FAILED",
} as const;
export type StudioTranscriptStatusKey = keyof typeof StudioTranscriptStatusMap;
export type StudioTranscriptStatusValue =
  (typeof StudioTranscriptStatusMap)[StudioTranscriptStatusKey];

export const TranscriptExportFormatMap = {
  srt: "srt",
  vtt: "vtt",
} as const;
export type TranscriptExportFormatKey = keyof typeof TranscriptExportFormatMap;
export type TranscriptExportFormatValue =
  (typeof TranscriptExportFormatMap)[TranscriptExportFormatKey];
