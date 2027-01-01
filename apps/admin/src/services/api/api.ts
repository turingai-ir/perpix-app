export interface paths {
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
    /**
     * Set Cost
     * @description Completes a generation of which nobody knows the cost. The user pays no more than was held.
     */
    readonly post: operations["admin_ai_gateway_generation_set_cost"];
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
    /**
     * Record External Task
     * @description Waits again for a task that was found at the provider.
     */
    readonly post: operations["admin_ai_gateway_generation_external_task"];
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
    /**
     * Fail Generation
     * @description Ends a generation in review, or one older than an hour that no worker holds, as failed. The user pays nothing.
     */
    readonly post: operations["admin_ai_gateway_generation_fail"];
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
    /** Report Generations: daily */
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
    /** Report Generations: models */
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
    /** Report Generations: providers */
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
    /** Report Generations: statuses */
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
    /**
     * Create Model
     * @description The new model comes after all others in the catalog.
     */
    readonly post: operations["admin_ai_registry_create_model"];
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
     * @description Shows these models in this order, in the places that they have now. The others stay where they are.
     */
    readonly put: operations["admin_ai_registry_reorder_models"];
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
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
    /**
     * Update Model
     * @description Changes only the fields that are sent.
     */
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
    /**
     * Reorder Model Providers
     * @description Gives the providers of the model new priorities, the first the highest.
     */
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
    /**
     * Update Provider Link
     * @description Changes only the fields that are sent.
     */
    readonly patch: operations["admin_ai_registry_update_provider_link"];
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
    /**
     * Update Provider
     * @description Changes only the fields that are sent.
     */
    readonly patch: operations["admin_ai_registry_update_provider"];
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
    /**
     * Check User Task Result
     * @description A message as its user sees it, also after the seven days that they do.
     */
    readonly get: operations["admin_ai_task_check_user_task_result"];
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
    /** Revoke the key of a user */
    readonly delete: operations["admin_auth_revoke_api_token"];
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
  readonly "/api/admin/v1/auth/me": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /**
     * Get Identity
     * @description Which admin is signed in, and what they may do.
     */
    readonly get: operations["admin_auth_identity"];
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
     * Send a code to see whether an SMS arrives
     * @description The code is good for nothing. The answer says that the SMS waits to be sent, not that it arrived.
     */
    readonly post: operations["admin_auth_test_sms"];
    readonly delete?: never;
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
     * Keep a user out, and end their sessions and API tokens
     * @description Only a superadmin may do this to an admin.
     */
    readonly put: operations["admin_auth_ban_user"];
    readonly post?: never;
    /**
     * Let a user sign in again; what the ban ended stays so
     * @description Only a superadmin may do this to an admin.
     */
    readonly delete: operations["admin_auth_unban_user"];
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
     * List the sessions of a user, also the ended ones, the newest first
     * @description Only a superadmin may do this to an admin.
     */
    readonly get: operations["admin_auth_list_sessions"];
    readonly put?: never;
    readonly post?: never;
    /**
     * Sign a user out on every device; they may sign in again
     * @description Only a superadmin may do this to an admin.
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
     * End one session of a user
     * @description Only a superadmin may do this to an admin.
     */
    readonly delete: operations["admin_auth_revoke_session"];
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
     * @description Deletes files. Those that are not there, or that a generation needs, are left out of the answer.
     */
    readonly post: operations["admin_file_manager_delete_bulk_files"];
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
     * @description Deletes a file, unless a generation that has not ended needs it.
     */
    readonly delete: operations["admin_file_manager_delete_file"];
    readonly options?: never;
    readonly head?: never;
    /** Update File */
    readonly patch: operations["admin_file_manager_update_file"];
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
  readonly "/api/admin/v1/job-schedules": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Times of the Regular Work */
    readonly get: operations["admin_job_schedules"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/job-schedules/{kind}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly kind: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    /** Change a Schedule */
    readonly put: operations["admin_job_schedules_set"];
    readonly post?: never;
    /** Reset a Schedule */
    readonly delete: operations["admin_job_schedules_reset"];
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/job-schedules/{kind}/run": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly kind: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Run Work Now */
    readonly post: operations["admin_job_schedules_run"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/jobs": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Background Jobs */
    readonly get: operations["admin_jobs"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/jobs/counts": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Count the Jobs */
    readonly get: operations["admin_jobs_counts"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/jobs/{id}/cancel": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly id: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Cancel a Job */
    readonly post: operations["admin_jobs_cancel"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/jobs/{id}/retry": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly id: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Run a Job Again */
    readonly post: operations["admin_jobs_retry"];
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
    /**
     * Set Link Pricing
     * @description Sells the tokens of a model at a provider for these prices.
     */
    readonly put: operations["admin_llm_gateway_set_link_pricing_route"];
    readonly post?: never;
    /**
     * Clear Link Pricing
     * @description Stops selling the tokens of a model at a provider. What runs now is still charged.
     */
    readonly delete: operations["admin_llm_gateway_clear_link_pricing_route"];
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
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
    /**
     * Import Model
     * @description Keeps a model, its providers and the prices of its tokens: all of it, or nothing.
     */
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
    /**
     * List Link Pricing
     * @description The prices of the tokens at every provider of a model, the preferred first.
     */
    readonly get: operations["admin_llm_gateway_list_link_pricing_route"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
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
    /**
     * Usage Report
     * @description What was sold and what it cost, by model, provider and user.
     */
    readonly get: operations["admin_llm_gateway_report_usage"];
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
  readonly "/api/admin/v1/payments/{intent_uuid}/redeliver": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly intent_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Redeliver Purchase
     * @description Tries once more to deliver a paid purchase that waits for a person.
     */
    readonly post: operations["admin_payment_redeliver"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/payments/{intent_uuid}/resolve": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly intent_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Resolve Purchase
     * @description Takes a paid purchase that waits for a person out of the review, after the user was compensated in another way. What the user sees of it stays.
     */
    readonly post: operations["admin_payment_resolve"];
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
  readonly "/api/admin/v1/settings": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Settings of the services */
    readonly get: operations["admin_settings"];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/settings/{section}": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly section: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    /** Change Settings */
    readonly put: operations["admin_settings_save"];
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/settings/{section}/check": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly section: string;
      };
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Test the Connection */
    readonly post: operations["admin_settings_check"];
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
     * @description The presets of the admins in order, also the hidden ones.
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
     * @description Shows these presets first, in this order. The others follow as they are.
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
     * @description Replaces every field of a preset of the admins.
     */
    readonly put: operations["admin_studio_update_caption_preset"];
    readonly post?: never;
    /**
     * Delete Caption Preset
     * @description Removes a preset of the admins. Copies that users saved stay.
     */
    readonly delete: operations["admin_studio_delete_caption_preset"];
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly "/api/admin/v1/studio/transcripts/report": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Report Transcripts */
    readonly get: operations["admin_studio_report_transcripts"];
    readonly put?: never;
    readonly post?: never;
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
    /**
     * Activate User Subscription
     * @description Gives a user a plan without a payment, with its gift, in the place of what they have of its kind.
     */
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
    /**
     * Deactivate User Subscription
     * @description Ends what a user has of a kind now. The default plan stays.
     */
    readonly post: operations["admin_subscription_deactivate_user_subscription"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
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
    readonly get: operations["admin_subscription_list_operations"];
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
    /**
     * List Plans
     * @description All plans, also those that are not sold.
     */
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
    /**
     * Hard Delete User
     * @description Deletes a user for good, with their wallet, subscriptions, files and tasks. Only for a superadmin. A user who paid, or whose money was ever held, cannot be deleted: ban them instead.
     */
    readonly delete: operations["admin_hard_delete_user"];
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
    /**
     * Charge Wallet
     * @description Adds money to the wallet of a user, without a payment.
     */
    readonly post: operations["admin_wallets_charge_wallet"];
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
  readonly "/api/v1/auth/api-tokens": {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List your keys, without the keys themselves */
    readonly get: operations["auth_list_api_tokens"];
    readonly put?: never;
    /** Create a key for a program; it is told only once */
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
    /** Revoke your key; the second time changes nothing */
    readonly delete: operations["auth_revoke_api_token"];
    readonly options?: never;
    readonly head?: never;
    /** Change the name or the limits of a key that still works */
    readonly patch: operations["auth_update_api_token"];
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
     * Send another code
     * @description The code before ends. Wrong attempts still count.
     */
    readonly post: operations["auth_challenge_resend"];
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
    /** Get the CSRF value again after a page was loaded again */
    readonly get: operations["auth_csrf"];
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
    /**
     * Sign in with a phone number and password
     * @description The refresh token comes in a cookie that a script cannot read. The answer to a wrong password and to an unknown number is the same.
     */
    readonly post: operations["auth_login"];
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
    /** Sign out on this device; the second time changes nothing */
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
    /** Sign out on every device */
    readonly post: operations["auth_logout_all"];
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
     * Change your password
     * @description Needs the current one. Signs you out everywhere and ends your API tokens.
     */
    readonly post: operations["auth_password_change"];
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
     * Send a code for a new password
     * @description The answer is the same for a number without an account, which gets no code.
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
     * Set a new password with a code
     * @description Signs the user out everywhere and ends their API tokens. They sign in with the new password.
     */
    readonly post: operations["auth_password_reset"];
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
     * Get a new access token
     * @description Send the cookies (`credentials: include`) and X-CSRF-TOKEN. Requests within a minute share one new refresh token. The session ends 30 days after its last refresh.
     */
    readonly post: operations["auth_refresh"];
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
     * Send a code for the registration
     * @description The answer is the same for a number that has an account, which gets no code.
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
    /**
     * Make an account with a code
     * @description Signs the user in, as POST /auth/login does.
     */
    readonly post: operations["auth_register"];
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
     * Start with a phone number
     * @description Tells whether to ask for a password or to register. Sends a code for a number that may register, which ends the one before.
     */
    readonly post: operations["auth_start"];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
}
export type webhooks = Record<string, never>;
export interface components {
  schemas: {
    readonly AccessAnswerBody: {
      readonly access_token: string;
      /**
       * Format: int64
       * @description Seconds
       */
      readonly expires_in: number;
      /** @enum {string} */
      readonly token_type: "bearer";
    };
    readonly ActivateInputBody: {
      /** Format: uuid */
      readonly plan_uuid: string;
      /** Format: uuid */
      readonly user_uuid: string;
    };
    readonly AdminFileBody: {
      readonly content_type: string;
      /** Format: date-time */
      readonly created_at: string;
      /** Format: date-time */
      readonly expire_at: string;
      readonly file_name: string;
      /** Format: int64 */
      readonly file_size: number;
      readonly is_public: boolean;
      readonly meta: {
        readonly [key: string]: unknown;
      };
      /** Format: date-time */
      readonly updated_at: string;
      /** Format: int32 */
      readonly user_id: number;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly AdminFilesAnswerBody: {
      readonly files: readonly components["schemas"]["AdminFileBody"][];
    };
    readonly AdminIdentityAnswerBody: {
      readonly scopes: readonly string[];
      /** Format: uuid */
      readonly user_uuid: string;
    };
    readonly AdminLink: {
      /** Format: int32 */
      readonly ai_model_id: number | null;
      /** Format: int32 */
      readonly ai_provider_id: number | null;
      readonly is_active: boolean;
      /** @description The settings of each mode; _shared has those of all */
      readonly modes: {
        readonly [key: string]: unknown;
      };
      /**
       * Format: int32
       * @description The highest is preferred
       */
      readonly priority: number;
      /** Format: uuid */
      readonly provider_uuid: string | null;
      /** @description The modes that are switched on */
      readonly workflow_modes: readonly string[];
    };
    readonly AdminModel: {
      readonly canonical_ui_schema: {
        readonly [key: string]: unknown;
      };
      /** Format: date-time */
      readonly created_at: string;
      readonly description: string | null;
      readonly display_name: string | null;
      /**
       * Format: int32
       * @description Its place in the catalog; the lowest comes first
       */
      readonly display_order: number;
      readonly icon_url: string | null;
      readonly is_active: boolean;
      /**
       * Format: int64
       * @description In micro-dollars; null when nothing has a price
       */
      readonly max_cost: number | null;
      readonly meta: {
        readonly [key: string]: unknown;
      };
      /**
       * Format: int64
       * @description In micro-dollars; null when nothing has a price
       */
      readonly min_cost: number | null;
      readonly model_owner: string;
      readonly modes_supported: {
        readonly [key: string]: components["schemas"]["ModeDefinition"];
      };
      readonly name: string;
      readonly provider_links: readonly components["schemas"]["AdminLink"][];
      readonly supported_inputs: readonly (
        | "TEXT"
        | "IMAGE"
        | "AUDIO"
        | "VIDEO"
      )[];
      readonly supported_outputs: readonly (
        | "TEXT"
        | "IMAGE"
        | "AUDIO"
        | "VIDEO"
      )[];
      readonly tags: readonly string[];
      /** Format: date-time */
      readonly updated_at: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly AdminPageAuditRow: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["AuditRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly AdminPageFileRow: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["FileRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly AdminPageGenerationRow: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["GenerationRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly AdminPageMessageRow: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["MessageRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly AdminPageModelRow: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["ModelRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly AdminPageOperationRow: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["OperationRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly AdminPagePaymentRow: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["PaymentRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly AdminPageProviderRow: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["ProviderRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly AdminPageReportBucket: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["ReportBucket"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly AdminPageSessionRow: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["SessionRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly AdminPageSubscriptionRow: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["SubscriptionRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly AdminPageTaskRow: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["TaskRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly AdminPageTokenRow: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["TokenRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly AdminPageTransactionRow: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["TransactionRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly AdminPageUserRow: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["UserRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly AdminPageWalletRow: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["WalletRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly Animator: {
      /** @enum {string} */
      readonly after: "revert" | "keep";
      /** Format: double */
      readonly delayMs: number;
      /** Format: double */
      readonly durationMs: number;
      /** @enum {string} */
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
      /** @enum {string} */
      readonly from: "page" | "word";
      readonly jitter: components["schemas"]["Jitter"];
      /** Format: double */
      readonly periodMs: number;
      /** @description Each is [from, to]. opacity, scale, scaleX, scaleY and reveal multiply; x and y (in font sizes), rotate and skewX (degrees), blur (px) and glow add; tint (0 to 1) mixes the colour of the text toward tint. */
      readonly props: {
        readonly [key: string]: readonly number[] | null;
      };
      /** Format: int32 */
      readonly seed: number;
      readonly select: components["schemas"]["Selector"];
      /** Format: double */
      readonly staggerMs: number;
      /** @description The colour that the property tint mixes toward, and that of glow */
      readonly tint: string;
      /** @enum {string} */
      readonly trigger: "enter" | "exit" | "active" | "loop";
    };
    readonly ArrangeModelsInputBody: {
      /** @description Each once, the first to show first */
      readonly ai_model_uuids: readonly string[];
    };
    readonly ArrangeRequest: {
      /** @description Those to show first, in this order, each once */
      readonly preset_uuids: readonly string[];
    };
    readonly AuditRow: {
      readonly action: string;
      /** Format: uuid */
      readonly actor_uuid: string;
      /** Format: date-time */
      readonly created_at: string;
      readonly reason: string | null;
      /** Format: uuid */
      readonly resource_uuid: string | null;
      /** Format: uuid */
      readonly user_uuid: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly BackgroundJob: {
      /** Format: int64 */
      readonly attempt: number;
      /** Format: date-time */
      readonly attempted_at: string | null;
      /** Format: date-time */
      readonly created_at: string;
      readonly failures:
        | readonly components["schemas"]["BackgroundJobFailure"][]
        | null;
      /** Format: date-time */
      readonly finalized_at: string | null;
      /** Format: int64 */
      readonly id: number;
      readonly kind: string;
      /** Format: int64 */
      readonly max_attempts: number;
      readonly queue: string;
      readonly refs: {
        readonly [key: string]: string;
      };
      /** Format: date-time */
      readonly scheduled_at: string;
      readonly state: string;
    };
    readonly BackgroundJobCount: {
      /** Format: int64 */
      readonly count: number;
      readonly kind: string;
      readonly state: string;
    };
    readonly BackgroundJobCounts: {
      readonly counts:
        | readonly components["schemas"]["BackgroundJobCount"][]
        | null;
    };
    readonly BackgroundJobFailure: {
      /** Format: date-time */
      readonly at: string;
      /** Format: int64 */
      readonly attempt: number;
      readonly error: string;
    };
    readonly BackgroundJobList: {
      readonly jobs: readonly components["schemas"]["BackgroundJob"][] | null;
    };
    readonly Base: {
      readonly fill: components["schemas"]["Fill"];
      readonly font: components["schemas"]["Font"];
      readonly shadow: components["schemas"]["Shadow"];
      readonly stroke: components["schemas"]["Stroke"];
      readonly text: components["schemas"]["Letter"];
    };
    readonly Box: {
      readonly color: string;
      readonly enabled: boolean;
      /** Format: double */
      readonly opacity: number;
      /** Format: double */
      readonly padding: number;
      /** Format: double */
      readonly radius: number;
    };
    readonly ChallengeAnswerBody: {
      /** Format: uuid */
      readonly challenge_id: string;
      /** Format: date-time */
      readonly expires_at: string;
      /** Format: date-time */
      readonly resend_available_at: string;
    };
    readonly Coded: {
      readonly code: string;
      /** @description The code, or one that says more */
      readonly detail: string;
    };
    readonly CreditAnswerBody: {
      /** Format: int64 */
      readonly amount_usdmicro: number;
      /** Format: date-time */
      readonly created_at: string;
      readonly meta: unknown;
      /** Format: int64 */
      readonly new_balance_usdmicro: number;
      /** Format: int64 */
      readonly old_balance_usdmicro: number;
      /** Format: uuid */
      readonly performed_by_admin_uuid: string;
      /** Format: uuid */
      readonly transaction_uuid: string;
      /** Format: date-time */
      readonly updated_at: string;
      /** Format: uuid */
      readonly user_uuid: string;
      /** Format: uuid */
      readonly wallet_uuid: string;
    };
    readonly CreditInputBody: {
      /** Format: int64 */
      readonly amount_usdmicro: number;
      readonly meta?: {
        readonly [key: string]: unknown;
      };
      /** Format: uuid */
      readonly user_uuid: string;
    };
    readonly CsrfAnswerBody: {
      readonly csrf_token: string;
    };
    readonly DeactivateInputBody: {
      /**
       * @default core
       * @enum {string}
       */
      readonly kind: "core" | "caption";
      /** Format: uuid */
      readonly user_uuid: string;
    };
    readonly DecidedPurchase: {
      /** @enum {string} */
      readonly fulfillment_status:
        | "NOT_READY"
        | "PENDING"
        | "SUCCEEDED"
        | "NEEDS_REVIEW";
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly DecisionInputBody: {
      /** @description Kept with the decision */
      readonly reason: string;
    };
    readonly Decoration: {
      readonly color: string;
      /**
       * Format: int32
       * @description How many stars a sparkle throws
       */
      readonly count: number;
      /** @enum {string} */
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
      /** Format: double */
      readonly radius: number;
      /** @enum {string} */
      readonly reveal: "fade" | "sweep";
      readonly select: components["schemas"]["DecorationSelect"];
      /**
       * Format: double
       * @description How thick a line is, or the padding of a pill
       */
      readonly size: number;
    };
    readonly DecorationSelect: {
      readonly roles: readonly string[];
      readonly states: readonly ("upcoming" | "active" | "spoken")[];
    };
    readonly DeleteInputBody: {
      readonly file_uuids: readonly string[];
    };
    readonly DescribeBody: {
      readonly file_name: string;
      /** @description Takes the place of the whole meta */
      readonly meta?: {
        readonly [key: string]: unknown;
      };
    };
    readonly Emoji: {
      readonly enabled: boolean;
      /** Format: double */
      readonly size: number;
    };
    readonly FailGeneration: {
      /** @description Kept with the action */
      readonly reason: string;
    } & {
      readonly [key: string]: unknown;
    };
    readonly FileRow: {
      readonly content_type: string;
      /** Format: date-time */
      readonly created_at: string;
      /** Format: date-time */
      readonly expire_at: string;
      readonly file_name: string;
      /** Format: int64 */
      readonly file_size: number;
      readonly is_public: boolean;
      /**
       * Format: uuid
       * @description The owner
       */
      readonly user_uuid: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly Fill: {
      readonly color: string;
      readonly gradient: components["schemas"]["Gradient"];
      /** @description The words take these in turn, when they have none of their own */
      readonly palette: readonly string[];
    };
    readonly FindGenerationTask: {
      /** @description What the provider calls the task */
      readonly external_task_id: string;
      /** @description Kept with the action */
      readonly reason: string;
    } & {
      readonly [key: string]: unknown;
    };
    readonly Font: {
      readonly family: string;
      readonly italic: boolean;
      /** Format: double */
      readonly size: number;
      /** Format: int32 */
      readonly weight: number;
    };
    readonly GenerationReview: {
      /** @enum {string|null} */
      readonly review_reason: "COST_UNRESOLVED" | "RESULT_UNREADABLE" | null;
      /** @enum {string} */
      readonly status:
        | "PENDING"
        | "SUBMITTING"
        | "WAITING_RESULT"
        | "PROCESSING_OUTPUT"
        | "COMPLETED"
        | "FAILED"
        | "NEEDS_REVIEW";
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly GenerationRow: {
      /** Format: int64 */
      readonly actual_cost_usdmicro: number | null;
      /** Format: int32 */
      readonly attempts: number;
      /** Format: date-time */
      readonly created_at: string;
      /** Format: int64 */
      readonly estimated_cost_usdmicro: number | null;
      /** @description Whether the provider has a task for it */
      readonly has_external_task: boolean;
      readonly last_error: string | null;
      readonly model_name: string | null;
      /** Format: uuid */
      readonly model_uuid: string | null;
      /** Format: date-time */
      readonly next_run_at: string;
      readonly provider_name: string | null;
      /** Format: uuid */
      readonly provider_uuid: string | null;
      readonly release_reason: string | null;
      /** @description null when the wallet holds nothing */
      readonly reservation_status: string | null;
      /** Format: int64 */
      readonly reserved_usdmicro: number | null;
      /**
       * @description Only while an admin must look at it
       * @enum {string|null}
       */
      readonly review_reason: "COST_UNRESOLVED" | "RESULT_UNREADABLE" | null;
      /** @enum {string} */
      readonly status:
        | "PENDING"
        | "SUBMITTING"
        | "WAITING_RESULT"
        | "PROCESSING_OUTPUT"
        | "COMPLETED"
        | "FAILED"
        | "NEEDS_REVIEW";
      /**
       * Format: int32
       * @description How many answers of the provider in a row could not be read
       */
      readonly unreadable_polls: number;
      /** Format: date-time */
      readonly updated_at: string;
      /** Format: uuid */
      readonly user_uuid: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly Gradient: {
      readonly enabled: boolean;
      readonly from: string;
      readonly to: string;
    };
    readonly ImportedLink: {
      /** Format: uuid */
      readonly ai_provider_uuid: string;
      /** @default true */
      readonly is_active: boolean;
      /** @description For an LLM. Without it the prices stay as they are */
      readonly llm_pricing?: components["schemas"]["NewPricing"] | null;
      /** @description The settings of each mode; _shared has those of all */
      readonly modes?: {
        readonly [key: string]: unknown;
      };
      /**
       * Format: int32
       * @description The highest is preferred
       * @default 10
       */
      readonly priority: number;
      /** @description The modes to switch on, each once */
      readonly workflow_modes?: readonly string[];
    };
    readonly ImportedModel: {
      /** Format: uuid */
      readonly ai_model_uuid: string;
    };
    readonly Jitter: {
      /** Format: double */
      readonly rotate: number;
      /** Format: double */
      readonly scale: number;
      /** Format: double */
      readonly x: number;
      /** Format: double */
      readonly y: number;
    };
    readonly JobSchedule: {
      /** Format: int64 */
      readonly at_seconds: number;
      readonly by_clock: boolean;
      readonly changed: boolean;
      /** Format: int64 */
      readonly default_at_seconds: number;
      /** Format: int64 */
      readonly default_every_seconds: number;
      readonly enabled: boolean;
      /** Format: int64 */
      readonly every_seconds: number;
      readonly kind: string;
      /** Format: date-time */
      readonly next_at: string | null;
      readonly queue: string;
      /** Format: int64 */
      readonly shortest_seconds: number;
      /** Format: date-time */
      readonly updated_at: string | null;
    };
    readonly JobScheduleList: {
      readonly schedules:
        | readonly components["schemas"]["JobSchedule"][]
        | null;
    };
    readonly KeyBody: {
      /** Format: uuid */
      readonly id: string;
      readonly label: string | null;
      /**
       * @description Why the key is skipped
       * @enum {string|null}
       */
      readonly unavailable_reason: "OUT_OF_CREDIT" | "AUTH_FAILED" | null;
    };
    readonly Layout: {
      /** @enum {string} */
      readonly anchor: "top" | "middle" | "bottom";
      /** Format: double */
      readonly maxWidth: number;
      /** Format: double */
      readonly offset: number;
      /**
       * @description One word, one sentence, or as many whole sentences as ten words hold
       * @default auto
       * @enum {string}
       */
      readonly paging: "word" | "sentence" | "auto";
      /** Format: double */
      readonly pauseMs: number;
      /** @enum {string} */
      readonly safeZone: "none" | "reels";
      /**
       * Format: int32
       * @description Not used any more: see paging
       */
      readonly wordsPerPage: number;
    };
    readonly Letter: {
      /** @enum {string} */
      readonly align: "center" | "left" | "right";
      /** Format: double */
      readonly letterSpacing: number;
      /** Format: double */
      readonly lineHeight: number;
      readonly uppercase: boolean;
    };
    readonly LinkChange: {
      /** @description null switches the link off */
      readonly is_active?: boolean | null;
      /** @description Replaces all of them */
      readonly modes?: {
        readonly [key: string]: unknown;
      } | null;
      /**
       * Format: int32
       * @description Not null. The highest is preferred
       */
      readonly priority?: number | null;
      /** @description The modes to switch on, each once */
      readonly workflow_modes?: readonly string[] | null;
    };
    readonly LinkPricing: {
      /** Format: int32 */
      readonly ai_provider_id: number;
      /** Format: int32 */
      readonly link_id: number;
      /** @description null for a link that sells no tokens */
      readonly pricing: components["schemas"]["Pricing"] | null;
    };
    readonly LinksBody: {
      readonly content_type: string;
      /** @description A browser saves the file */
      readonly download_url: string;
      /**
       * Format: date-time
       * @description Until when both work
       */
      readonly expire_at: string;
      /** Format: int64 */
      readonly file_size: number;
      /** Format: uuid */
      readonly file_uuid: string;
      /** @description A browser shows the file */
      readonly preview_url: string;
    };
    readonly ListAnswerBody: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["PlanRow"][];
      /** Format: int32 */
      readonly limit: number;
      /** Format: int64 */
      readonly offset: number;
      /** Format: int64 */
      readonly total_count: number;
    };
    readonly LoginRequest: {
      /** Format: password */
      readonly password: string;
      /** @example +989123456789 */
      readonly phone_number: string;
    };
    readonly MessageRow: {
      /** Format: uuid */
      readonly ai_model_uuid: string | null;
      /** Format: date-time */
      readonly created_at: string;
      readonly message: string | null;
      readonly role: string;
      readonly task_status: string | null;
      /** Format: uuid */
      readonly task_uuid: string;
      /** Format: uuid */
      readonly user_uuid: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly ModeDefinition: {
      /** @description What an app sends to choose it */
      readonly value: string;
    };
    readonly ModelChange: {
      readonly canonical_ui_schema?: {
        readonly [key: string]: unknown;
      } | null;
      readonly description?: string | null;
      readonly display_name?: string | null;
      readonly icon_url?: string | null;
      /** @description null switches the model off */
      readonly is_active?: boolean | null;
      readonly meta?: {
        readonly [key: string]: unknown;
      } | null;
      /**
       * @description Not null
       * @enum {string|null}
       */
      readonly model_owner?:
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
        | "ANTHROPIC"
        | "DEEP_SEEK"
        | null;
      /**
       * @deprecated
       * @description The old name of modes_supported
       */
      readonly modes?: {
        readonly [key: string]: components["schemas"]["ModeDefinition"];
      } | null;
      /** @description Replaces all of them */
      readonly modes_supported?: {
        readonly [key: string]: components["schemas"]["ModeDefinition"];
      } | null;
      /** @description Not null */
      readonly name?: string | null;
      readonly supported_inputs?:
        | readonly ("TEXT" | "IMAGE" | "AUDIO" | "VIDEO")[]
        | null;
      readonly supported_outputs?:
        | readonly ("TEXT" | "IMAGE" | "AUDIO" | "VIDEO")[]
        | null;
      readonly tags?: readonly string[] | null;
    };
    readonly ModelRow: {
      /** Format: int64 */
      readonly active_provider_count: number;
      /**
       * Format: int64
       * @description Those of them that have a key that works, or need none
       */
      readonly available_provider_count: number;
      /** Format: date-time */
      readonly created_at: string;
      readonly description: string | null;
      readonly display_name: string | null;
      /** Format: int32 */
      readonly display_order: number;
      readonly icon_url: string | null;
      readonly is_active: boolean;
      readonly is_llm: boolean;
      /** @description Whether a provider has a price for its tokens */
      readonly llm_priced: boolean;
      /**
       * Format: int64
       * @description In micro-dollars; null when nothing has a price
       */
      readonly max_cost: number | null;
      /**
       * Format: int64
       * @description In micro-dollars; null when nothing has a price
       */
      readonly min_cost: number | null;
      readonly model_owner: string;
      readonly name: string;
      readonly supported_inputs: readonly (
        | "TEXT"
        | "IMAGE"
        | "AUDIO"
        | "VIDEO"
      )[];
      readonly supported_outputs: readonly (
        | "TEXT"
        | "IMAGE"
        | "AUDIO"
        | "VIDEO"
      )[];
      readonly tags: readonly string[];
      /** Format: date-time */
      readonly updated_at: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly ModelUsage: {
      readonly charged_usdmicro: number;
      readonly input_tokens: number;
      /** @description What requests cost over what they were sold for */
      readonly loss_usdmicro: number;
      readonly model_name: string;
      readonly output_tokens: number;
      /** Format: int64 */
      readonly requests: number;
      /**
       * Format: int64
       * @description Those that nobody paid for
       */
      readonly unanswered: number;
      readonly upstream_cost_usdmicro: number;
    };
    readonly NewImport: {
      /**
       * Format: uuid
       * @description The model to change; without it there is a new one
       */
      readonly ai_model_uuid?: string | null;
      /** @description Replaces all of a model that exists */
      readonly model: components["schemas"]["NewModel"];
      /** @description Those that the model has and are not here stay */
      readonly providers?: readonly components["schemas"]["ImportedLink"][];
    };
    readonly NewLink: {
      /** Format: uuid */
      readonly ai_provider_uuid: string;
      /** @default true */
      readonly is_active: boolean;
      /** @description The settings of each mode; _shared has those of all */
      readonly modes?: {
        readonly [key: string]: unknown;
      };
      /**
       * Format: int32
       * @description The highest is preferred
       * @default 10
       */
      readonly priority: number;
      /** @description The modes to switch on, each once */
      readonly workflow_modes?: readonly string[];
    };
    readonly NewModel: {
      readonly canonical_ui_schema?: {
        readonly [key: string]: unknown;
      };
      readonly description?: string | null;
      readonly display_name?: string | null;
      readonly icon_url?: string | null;
      /** @default true */
      readonly is_active: boolean;
      readonly meta?: {
        readonly [key: string]: unknown;
      };
      /** @enum {string} */
      readonly model_owner:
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
        | "ANTHROPIC"
        | "DEEP_SEEK";
      /**
       * @deprecated
       * @description The old name of modes_supported
       */
      readonly modes?: {
        readonly [key: string]: components["schemas"]["ModeDefinition"];
      };
      readonly modes_supported?: {
        readonly [key: string]: components["schemas"]["ModeDefinition"];
      };
      readonly name: string;
      readonly supported_inputs?: readonly (
        | "TEXT"
        | "IMAGE"
        | "AUDIO"
        | "VIDEO"
      )[];
      readonly supported_outputs?: readonly (
        | "TEXT"
        | "IMAGE"
        | "AUDIO"
        | "VIDEO"
      )[];
      readonly tags?: readonly string[];
    };
    readonly NewPlan: {
      readonly allowed_models?: readonly string[];
      /**
       * Format: int64
       * @description Only core plans give one
       */
      readonly balance_gift_amount_usdmicro?: number | null;
      /** Format: int64 */
      readonly base_price_usdmicro: number;
      readonly description?: string | null;
      /** Format: int64 */
      readonly discounted_price_usdmicro: number;
      readonly display_name?: string | null;
      /**
       * Format: int32
       * @default 30
       */
      readonly duration_days: number;
      /** @default true */
      readonly is_active: boolean;
      /** @description Takes the place of the default plan of the kind */
      readonly is_default?: boolean;
      readonly is_recommended?: boolean;
      /**
       * @description The product the plan is for. It does not change later.
       * @default core
       * @enum {string}
       */
      readonly kind: "core" | "caption";
      readonly meta?: {
        readonly [key: string]: unknown;
      } | null;
      readonly name: string;
      readonly scopes?: readonly string[];
      /** @description Takes the place of all settings */
      readonly settings?: {
        readonly studio?: components["schemas"]["StudioRequest"];
      } | null;
    };
    readonly NewPricing: {
      /** @description What a million tokens cost our users, in micro-dollars */
      readonly customer: components["schemas"]["NewRates"];
      /** @enum {string} */
      readonly protocol:
        | "openai_chat"
        | "openai_responses"
        | "anthropic_messages";
      readonly protocols?:
        | readonly ("openai_chat" | "openai_responses" | "anthropic_messages")[]
        | null;
      /** @description What they cost us */
      readonly upstream: components["schemas"]["NewRates"];
      /** @description Its name at the provider, of 1 to 128 characters */
      readonly upstream_model: string;
    };
    readonly NewProvider: {
      /** @description In the order in which they are tried */
      readonly api_keys?: readonly components["schemas"]["SentKey"][];
      readonly base_api_url?: string | null;
      /**
       * Format: double
       * @description What a unit of the provider, as a credit, is worth in micro-dollars
       */
      readonly cost_to_usdmicro?: number | null;
      readonly display_name?: string | null;
      readonly meta?: {
        readonly [key: string]: unknown;
      };
      /** @enum {string} */
      readonly name:
        | "RUNWARE"
        | "AIMLAPI"
        | "KIE"
        | "OPENAI"
        | "GOOGLE"
        | "OPENROUTER";
      /** Format: int32 */
      readonly rate_limit_per_min?: number | null;
    };
    readonly NewRates: {
      /**
       * Format: int64
       * @description null when these cost as much as the input
       */
      readonly cache_creation?: number | null;
      /**
       * Format: int64
       * @description null when these cost as much as the input
       */
      readonly cache_read?: number | null;
      /** Format: int64 */
      readonly input: number;
      /** @description Both of the last two, or none */
      readonly long_context?: components["schemas"]["NewTier"] | null;
      /**
       * Format: int64
       * @description From how many tokens of input the other prices hold
       */
      readonly long_context_above?: number | null;
      /** Format: int64 */
      readonly output: number;
    };
    readonly NewTier: {
      /**
       * Format: int64
       * @description null when these cost as much as the input
       */
      readonly cache_creation?: number | null;
      /**
       * Format: int64
       * @description null when these cost as much as the input
       */
      readonly cache_read?: number | null;
      /** Format: int64 */
      readonly input: number;
      /** Format: int64 */
      readonly output: number;
    };
    readonly NewTokenBody: {
      /** Format: date-time */
      readonly created_at: string;
      /** Format: int64 */
      readonly daily_limit_usdmicro: number | null;
      /** Format: date-time */
      readonly expires_at: string;
      readonly key_last4: string | null;
      /** Format: date-time */
      readonly last_used_at: string | null;
      /** Format: int64 */
      readonly monthly_limit_usdmicro: number | null;
      readonly name: string;
      /** Format: date-time */
      readonly revoked_at: string | null;
      readonly scopes: readonly (
        | "ai_registry:read"
        | "ai_task:read"
        | "ai_task:write"
        | "file_manager:read"
        | "file_manager:write"
        | "llm_gateway:write"
        | "studio:read"
        | "studio:write"
      )[];
      /** Format: int64 */
      readonly spend_limit_usdmicro: number | null;
      /** Format: int64 */
      readonly spent_usdmicro: number;
      /** @description The key, which is told only now */
      readonly token: string;
      /** @enum {string} */
      readonly token_type: "bearer";
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly NewTokenRequest: {
      /**
       * Format: int64
       * @description Starts again at midnight in Tehran
       */
      readonly daily_limit_usdmicro?: number | null;
      /**
       * Format: int64
       * @default 30
       */
      readonly expires_in_days: number;
      /**
       * Format: int64
       * @description Starts again on the first of the Persian month, in Tehran
       */
      readonly monthly_limit_usdmicro?: number | null;
      /**
       * @description 1 to 100 characters; the spaces around it are taken away
       * @example AI worker
       */
      readonly name: string;
      /** @description Each only once */
      readonly scopes: readonly (
        | "ai_registry:read"
        | "ai_task:read"
        | "ai_task:write"
        | "file_manager:read"
        | "file_manager:write"
        | "llm_gateway:write"
        | "studio:read"
        | "studio:write"
      )[];
      /**
       * Format: int64
       * @description What the key may spend in all on the LLM gateway, in micro-dollars
       */
      readonly spend_limit_usdmicro?: number | null;
    };
    readonly OperationRow: {
      /** Format: uuid */
      readonly actor_uuid: string;
      readonly completed: boolean;
      /** Format: date-time */
      readonly created_at: string;
      readonly operation: string;
      /** Format: uuid */
      readonly user_uuid: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly PasswordInputBody: {
      /** Format: password */
      readonly current_password: string;
      /** Format: password */
      readonly new_password: string;
    };
    readonly PaymentRow: {
      /** Format: date-time */
      readonly created_at: string;
      /** Format: date-time */
      readonly expires_at: string;
      readonly financial_status: string;
      readonly fulfillment_status: string;
      /** @description Why what was paid for could not be given */
      readonly refusal_reason: string | null;
      /** @description What the admin said */
      readonly resolution: string | null;
      /**
       * Format: date-time
       * @description When an admin resolved it
       */
      readonly resolved_at: string | null;
      /** @description Why a person has to look at the answer of the bank */
      readonly review_reason: string | null;
      readonly target_id: string;
      readonly target_type: string;
      /** Format: int64 */
      readonly total_irr: number;
      /** Format: int64 */
      readonly total_usdmicro: number;
      /** Format: uuid */
      readonly user_uuid: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly PhoneRequest: {
      /** @example +989123456789 */
      readonly phone_number: string;
    };
    readonly PlanBody: {
      readonly allowed_models: readonly string[];
      /** Format: int64 */
      readonly balance_gift_amount_usdmicro: number | null;
      /** @description Null while no exchange rate is known */
      readonly base_price_irr: number | null;
      /** Format: int64 */
      readonly base_price_usdmicro: number;
      /** Format: date-time */
      readonly created_at: string;
      /**
       * @description That of the prices in rials
       * @enum {string}
       */
      readonly currency: "IRR";
      readonly description: string | null;
      readonly discounted_price_irr: number | null;
      /**
       * Format: int64
       * @description What the user pays, without the tax
       */
      readonly discounted_price_usdmicro: number;
      readonly display_name: string | null;
      /** Format: int32 */
      readonly duration_days: number;
      readonly is_active: boolean;
      readonly is_default: boolean;
      readonly is_recommended: boolean;
      /**
       * @description The product the plan is for
       * @enum {string}
       */
      readonly kind: "core" | "caption";
      readonly meta: {
        readonly [key: string]: unknown;
      };
      readonly name: string;
      readonly scopes: readonly string[];
      readonly settings: components["schemas"]["SettingsBody"];
      /** Format: date-time */
      readonly updated_at: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly PlanChange: {
      readonly allowed_models?: readonly string[] | null;
      /**
       * Format: int64
       * @description null takes it away
       */
      readonly balance_gift_amount_usdmicro?: number | null;
      /** Format: int64 */
      readonly base_price_usdmicro?: number | null;
      /** @description null takes it away */
      readonly description?: string | null;
      /** Format: int64 */
      readonly discounted_price_usdmicro?: number | null;
      /** @description null takes it away */
      readonly display_name?: string | null;
      /** Format: int32 */
      readonly duration_days?: number | null;
      readonly is_active?: boolean | null;
      readonly is_default?: boolean | null;
      readonly is_recommended?: boolean | null;
      /** @description null empties it */
      readonly meta?: {
        readonly [key: string]: unknown;
      } | null;
      readonly name?: string | null;
      readonly scopes?: readonly string[] | null;
      /** @description Takes the place of all settings */
      readonly settings?: {
        readonly studio?: components["schemas"]["StudioRequest"];
      } | null;
    };
    readonly PlanRow: {
      readonly allowed_models: readonly string[];
      /** Format: int64 */
      readonly balance_gift_amount_usdmicro: number | null;
      /** @description Null while no exchange rate is known */
      readonly base_price_irr: number | null;
      /** Format: int64 */
      readonly base_price_usdmicro: number;
      /** Format: date-time */
      readonly created_at: string;
      readonly description: string | null;
      readonly discounted_price_irr: number | null;
      /**
       * Format: int64
       * @description What the user pays, without the tax
       */
      readonly discounted_price_usdmicro: number;
      readonly display_name: string | null;
      /** Format: int32 */
      readonly duration_days: number;
      readonly is_active: boolean;
      readonly is_default: boolean;
      readonly is_recommended: boolean;
      /**
       * @description The product the plan is for
       * @enum {string}
       */
      readonly kind: "core" | "caption";
      readonly meta: {
        readonly [key: string]: unknown;
      };
      readonly name: string;
      readonly scopes: readonly string[];
      readonly settings: components["schemas"]["SettingsBody"];
      /** Format: date-time */
      readonly updated_at: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly PolicyBody: {
      /** Format: int64 */
      readonly max_amount_usdmicro: number;
      /** Format: int64 */
      readonly min_amount_usdmicro: number;
      /** Format: int64 */
      readonly profit_percent: number;
      readonly tiers: readonly components["schemas"]["TierBody"][];
    };
    readonly PreferInputBody: {
      /** @description Every provider of the model once, the preferred first */
      readonly ai_provider_uuids: readonly string[];
    };
    readonly PresetBody: {
      readonly config: components["schemas"]["Template"];
      /** Format: date-time */
      readonly created_at: string;
      readonly is_active: boolean;
      readonly name: string;
      /** Format: int32 */
      readonly schema_version: number;
      /** Format: int32 */
      readonly sort_order: number;
      /**
       * Format: uuid
       * @description What it was copied from
       */
      readonly source_preset_uuid: string | null;
      /** Format: date-time */
      readonly updated_at: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly Pricing: {
      readonly customer: components["schemas"]["TokenRates"];
      /** @enum {string} */
      readonly protocol:
        | "openai_chat"
        | "openai_responses"
        | "anthropic_messages";
      readonly protocols?:
        | readonly ("openai_chat" | "openai_responses" | "anthropic_messages")[]
        | null;
      readonly upstream: components["schemas"]["TokenRates"];
      /** @description Its name at the provider */
      readonly upstream_model: string;
    };
    readonly ProviderBody: {
      readonly api_keys: readonly components["schemas"]["KeyBody"][];
      readonly base_api_url: string | null;
      /** Format: double */
      readonly cost_to_usdmicro: number | null;
      /** Format: date-time */
      readonly created_at: string;
      readonly display_name: string | null;
      readonly has_api_key: boolean;
      readonly meta: {
        readonly [key: string]: unknown;
      };
      readonly name: string;
      /** Format: int32 */
      readonly rate_limit_per_min: number | null;
      /**
       * @description Why the provider is skipped: set once every key is
       * @enum {string|null}
       */
      readonly unavailable_reason: "OUT_OF_CREDIT" | "AUTH_FAILED" | null;
      /** Format: date-time */
      readonly updated_at: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly ProviderChange: {
      /** @description All of them, in the order in which they are tried: one that is left out is removed */
      readonly api_keys?: readonly components["schemas"]["SentKey"][] | null;
      readonly base_api_url?: string | null;
      /** Format: double */
      readonly cost_to_usdmicro?: number | null;
      readonly display_name?: string | null;
      readonly meta?: {
        readonly [key: string]: unknown;
      } | null;
      /** Format: int32 */
      readonly rate_limit_per_min?: number | null;
      /**
       * @description Only null: the keys that were skipped are used again
       * @enum {string|null}
       */
      readonly unavailable_reason?: "OUT_OF_CREDIT" | "AUTH_FAILED" | null;
    };
    readonly ProviderRow: {
      /** Format: date-time */
      readonly created_at: string;
      readonly display_name: string | null;
      readonly has_api_key: boolean;
      readonly name: string;
      /**
       * @description Set once no key works
       * @enum {string|null}
       */
      readonly unavailable_reason: "OUT_OF_CREDIT" | "AUTH_FAILED" | null;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly ProviderUsage: {
      readonly charged_usdmicro: number;
      /** @description null when the provider no longer serves the model */
      readonly provider_name: string | null;
      /** Format: int64 */
      readonly requests: number;
      readonly upstream_cost_usdmicro: number;
    };
    readonly Refusal: {
      /** @description A message, or for a validation error the list of what is wrong */
      readonly detail: unknown;
      readonly request_id: string;
      /** @description With 426: the kind of plan that has it */
      readonly required_kind?: string;
      /** @description With 426: what the plan of the user lacks */
      readonly required_scopes?: readonly string[] | null;
      /**
       * Format: int64
       * @description With 429: seconds to wait
       */
      readonly retry_after?: number;
      /**
       * Format: int64
       * @description The application's own code, not the HTTP status
       */
      readonly status_code: number;
    } & {
      readonly [key: string]: unknown;
    };
    readonly RegisterInputBody: {
      /** Format: uuid */
      readonly challenge_id: string;
      /** @example 123456 */
      readonly otp_code: string;
      /** Format: password */
      readonly password: string;
    };
    readonly ReportBucket: {
      readonly amount_irr: number;
      readonly amount_usdmicro: number;
      readonly bytes: number;
      /** Format: int64 */
      readonly count: number;
      readonly key: string;
    };
    readonly ResetInputBody: {
      /** Format: uuid */
      readonly challenge_id: string;
      /** Format: password */
      readonly new_password: string;
      /** @example 123456 */
      readonly otp_code: string;
    };
    readonly RoleRule: {
      readonly role: string;
      /** @enum {string} */
      readonly when: "number" | "longest" | "last";
    };
    readonly RoleStyle: {
      readonly color?: string | null;
      readonly family?: string | null;
      readonly italic?: boolean | null;
      /** Format: double */
      readonly scale?: number | null;
      readonly strokeColor?: string | null;
      /** Format: double */
      readonly strokeWidth?: number | null;
      readonly uppercase?: boolean | null;
      /** Format: int32 */
      readonly weight?: number | null;
    };
    readonly Selector: {
      /** @enum {string} */
      readonly position: "any" | "first" | "last" | "odd" | "even";
      /** @description None is every role */
      readonly roles: readonly string[];
      /** @enum {string} */
      readonly scope: "page" | "line" | "word" | "char";
      /** @description None is every state. Only words have one */
      readonly states: readonly ("upcoming" | "active" | "spoken")[];
    };
    readonly SentKey: {
      /** @description 1 to 512 characters. A key that is kept needs none */
      readonly api_key?: string | null;
      /**
       * Format: uuid
       * @description That of a key to keep; left out for a new one
       */
      readonly id?: string | null;
      /** @description Up to 128 characters */
      readonly label?: string | null;
    };
    readonly ServiceSettings: {
      readonly applies_after_restart: boolean;
      readonly can_check: boolean;
      readonly fields: readonly components["schemas"]["SettingsField"][] | null;
      readonly is_stored: boolean;
      readonly name: string;
    };
    readonly SessionBody: {
      /** Format: date-time */
      readonly created_at: string;
      /** Format: date-time */
      readonly expires_at: string;
      /** Format: date-time */
      readonly revoked_at: string | null;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly SessionRow: {
      /** Format: date-time */
      readonly created_at: string;
      /** Format: date-time */
      readonly expires_at: string;
      /** Format: date-time */
      readonly revoked_at: string | null;
      /** @enum {string} */
      readonly status: "active" | "revoked" | "expired";
      /** Format: uuid */
      readonly user_uuid: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly SessionsAnswerBody: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["SessionBody"][];
    };
    readonly SetGenerationCost: {
      /**
       * Format: int64
       * @description What the provider took, in micro-dollars
       */
      readonly actual_cost_usdmicro: number;
      /** @description Kept with the action */
      readonly reason: string;
    } & {
      readonly [key: string]: unknown;
    };
    readonly SetScheduleRequestBody: {
      /** Format: int64 */
      readonly at_seconds: number;
      readonly enabled: boolean;
      /** Format: int64 */
      readonly every_seconds: number;
    };
    readonly SettingsBody: {
      readonly studio: components["schemas"]["StudioBody"];
    };
    readonly SettingsChanges: {
      readonly values: {
        readonly [key: string]: string;
      };
    };
    readonly SettingsField: {
      readonly is_required: boolean;
      readonly is_secret: boolean;
      readonly is_set: boolean;
      /** @enum {string} */
      readonly kind:
        | "text"
        | "address"
        | "money"
        | "percent"
        | "switch"
        | "number"
        | "origins";
      /** Format: int64 */
      readonly least?: number;
      /** Format: int64 */
      readonly most?: number;
      readonly name: string;
      readonly value: string;
    };
    readonly SettingsList: {
      readonly sections:
        | readonly components["schemas"]["ServiceSettings"][]
        | null;
    };
    readonly SettingsTrial: {
      readonly target?: string;
      readonly values: {
        readonly [key: string]: string;
      };
    };
    readonly Shadow: {
      /** Format: double */
      readonly blur: number;
      readonly color: string;
      readonly enabled: boolean;
      /** Format: double */
      readonly offsetX: number;
      /** Format: double */
      readonly offsetY: number;
      /** Format: double */
      readonly opacity: number;
    };
    readonly SharedPresetBody: {
      /** @description null when what is kept is no valid template. Such a preset can only be deleted */
      readonly config: components["schemas"]["Template"] | null;
      /** Format: date-time */
      readonly created_at: string;
      readonly is_active: boolean;
      readonly name: string;
      /** Format: int32 */
      readonly schema_version: number;
      /** Format: int32 */
      readonly sort_order: number;
      /**
       * Format: uuid
       * @description What it was copied from
       */
      readonly source_preset_uuid: string | null;
      /** Format: date-time */
      readonly updated_at: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly SharedPresetsAnswerBody: {
      readonly items: readonly components["schemas"]["SharedPresetBody"][];
    };
    readonly SharedRequest: {
      readonly config: components["schemas"]["Template"];
      /**
       * @description A hidden preset is not offered to users
       * @default true
       */
      readonly is_active: boolean;
      /** @description 1 to 64 characters, without the spaces around it */
      readonly name: string;
      /**
       * Format: int32
       * @description The version of the format of config
       * @default 1
       * @enum {integer}
       */
      readonly schema_version: 1;
      /**
       * Format: int32
       * @description The lowest comes first
       */
      readonly sort_order?: number;
    };
    readonly Shown: {
      /** Format: date-time */
      readonly date: string;
      /** @enum {string} */
      readonly from_currency: "USD" | "IRR" | "USDMICRO";
      /** @enum {string} */
      readonly to_currency: "USD" | "IRR" | "USDMICRO";
      /**
       * @description Rials for one micro-dollar, a decimal number
       * @example 1.23456789
       */
      readonly value: string;
    };
    readonly StartAnswerBody: {
      /** Format: uuid */
      readonly challenge_id?: string;
      /** Format: date-time */
      readonly expires_at?: string;
      /**
       * @description With registration the other fields are there too
       * @enum {string}
       */
      readonly next_step: "password" | "registration";
      /** Format: date-time */
      readonly resend_available_at?: string;
    };
    readonly StateStyle: {
      readonly color?: string | null;
      /** Format: double */
      readonly opacity?: number | null;
      /** Format: double */
      readonly scale?: number | null;
      readonly strokeColor?: string | null;
    };
    readonly States: {
      readonly active: components["schemas"]["StateStyle"];
      readonly previous?: components["schemas"]["StateStyle"];
      readonly spoken: components["schemas"]["StateStyle"];
      readonly upcoming: components["schemas"]["StateStyle"];
    };
    readonly Stroke: {
      readonly color: string;
      /** Format: double */
      readonly width: number;
    };
    readonly StudioBody: {
      /**
       * Format: int64
       * @description How many caption presets of their own a user can keep; 0 is no limit of the plan
       */
      readonly caption_preset_limit: number;
      /**
       * Format: int64
       * @description How many videos a user can make in a day; 0 is no limit, null the default of the app
       */
      readonly export_daily_limit: number | null;
      /**
       * Format: int64
       * @description How long a video that a user makes may be; 0 is no limit, null the default of the app
       */
      readonly export_max_duration_seconds: number | null;
      /**
       * Format: int64
       * @description How many new transcripts a user can start in 24 hours; 0 is no limit
       */
      readonly transcript_daily_limit: number;
      /**
       * Format: int64
       * @description How many minutes of sound a user can use in 24 hours; 0 is no limit
       */
      readonly transcript_daily_minutes_limit: number;
      /**
       * Format: int64
       * @description How long a video or a sound may be; 0 is no limit
       */
      readonly transcript_max_duration_seconds: number;
      /**
       * Format: int64
       * @description How many minutes of sound a user can use in 30 days; 0 is no limit
       */
      readonly transcript_monthly_minutes_limit: number;
    };
    readonly StudioRequest: {
      /**
       * Format: int64
       * @description 0 is no limit of the plan
       * @default 0
       */
      readonly caption_preset_limit: number;
      /**
       * Format: int64
       * @description 0 is no limit, null the default of the app
       */
      readonly export_daily_limit?: number | null;
      /**
       * Format: int64
       * @description 0 is no limit, null the default of the app
       */
      readonly export_max_duration_seconds?: number | null;
      /**
       * Format: int64
       * @description 0 is no limit
       * @default 20
       */
      readonly transcript_daily_limit: number | null;
      /**
       * Format: int64
       * @description 0 is no limit
       * @default 0
       */
      readonly transcript_daily_minutes_limit: number | null;
      /**
       * Format: int64
       * @description 0 is no limit
       * @default 600
       */
      readonly transcript_max_duration_seconds: number | null;
      /**
       * Format: int64
       * @description 0 is no limit
       * @default 0
       */
      readonly transcript_monthly_minutes_limit: number | null;
    };
    readonly SubscriptionBody: {
      /** Format: date-time */
      readonly expires_at: string | null;
      readonly is_default_plan: boolean;
      readonly plan: components["schemas"]["PlanBody"];
      /** Format: date-time */
      readonly started_at: string;
      /**
       * Format: uuid
       * @description Null for the default plan, which nobody bought
       */
      readonly uuid: string | null;
    };
    readonly SubscriptionRow: {
      /** Format: date-time */
      readonly created_at: string;
      /** Format: date-time */
      readonly expires_at: string;
      /** @enum {string} */
      readonly kind: "core" | "caption";
      readonly plan_name: string;
      /** Format: uuid */
      readonly plan_uuid: string;
      /** Format: date-time */
      readonly started_at: string;
      /** @enum {string} */
      readonly status: "active" | "expired" | "replaced" | "scheduled";
      /** Format: uuid */
      readonly user_uuid: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly TaskError: {
      /**
       * @description What to offer the user
       * @enum {string}
       */
      readonly action:
        | "MODIFY_INPUT"
        | "RETRY_LATER"
        | "RETRY_NOW"
        | "CONTACT_SUPPORT";
      /** @description For the user, in Persian */
      readonly message: string;
      /** @description Names the text for a translation */
      readonly message_key: string | null;
      /** @enum {string} */
      readonly reason:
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
      readonly retryable: boolean;
      /** @description What was wrong, as prompt or reference_image */
      readonly target: string | null;
    };
    readonly TaskMessage: {
      /** @description The settings of the model, and what was made */
      readonly ai_model_config: {
        readonly [key: string]: unknown;
      };
      /** Format: uuid */
      readonly ai_model_uuid: string | null;
      /** @description Why it failed */
      readonly error: components["schemas"]["TaskError"] | null;
      /** @description The prompt, the text that was made, or why it failed */
      readonly message: string | null;
      /** @description What the provider told of the result, as its size */
      readonly metadata: {
        readonly [key: string]: unknown;
      };
      /** @description The files that were made */
      readonly output_file_uuids: readonly string[];
      /**
       * @description USER for a request, ASSISTANT for an answer
       * @enum {string}
       */
      readonly role:
        | "SYSTEM"
        | "USER"
        | "ASSISTANT"
        | "TOOL"
        | "FUNCTION"
        | "INLINE";
      /** @enum {string|null} */
      readonly task_status:
        | "PENDING"
        | "IN_PROGRESS"
        | "SUCCESS"
        | "FAILED"
        | null;
      /** @description Nothing is made now: support will finish it or let it fail, and nothing is charged before. The status changes then */
      readonly under_review: boolean;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly TaskRow: {
      /** Format: date-time */
      readonly created_at: string;
      readonly task_type: string;
      /** Format: date-time */
      readonly updated_at: string;
      /** Format: uuid */
      readonly user_uuid: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly Template: {
      readonly animators: readonly components["schemas"]["Animator"][];
      readonly base: components["schemas"]["Base"];
      readonly box: components["schemas"]["Box"];
      readonly decorations: readonly components["schemas"]["Decoration"][];
      readonly emoji: components["schemas"]["Emoji"];
      readonly layout: components["schemas"]["Layout"];
      /** @description What an app must be able to draw to show the look as it was made */
      readonly requires: readonly string[];
      readonly roleRules: readonly components["schemas"]["RoleRule"][];
      readonly roles: {
        readonly [key: string]: components["schemas"]["RoleStyle"];
      };
      readonly states: components["schemas"]["States"];
      /**
       * Format: int32
       * @enum {integer}
       */
      readonly version: 1;
    };
    readonly TestAnswerBody: {
      /** @enum {string} */
      readonly status: "queued";
    };
    readonly TierBody: {
      /**
       * Format: int64
       * @description The part of our profit that is given back
       */
      readonly discount_percent: number;
      /** Format: int64 */
      readonly from_amount_usdmicro: number;
    };
    readonly TokenBody: {
      /** Format: date-time */
      readonly created_at: string;
      /** Format: int64 */
      readonly daily_limit_usdmicro: number | null;
      /** Format: date-time */
      readonly expires_at: string;
      readonly key_last4: string | null;
      /** Format: date-time */
      readonly last_used_at: string | null;
      /** Format: int64 */
      readonly monthly_limit_usdmicro: number | null;
      readonly name: string;
      /** Format: date-time */
      readonly revoked_at: string | null;
      readonly scopes: readonly (
        | "ai_registry:read"
        | "ai_task:read"
        | "ai_task:write"
        | "file_manager:read"
        | "file_manager:write"
        | "llm_gateway:write"
        | "studio:read"
        | "studio:write"
      )[];
      /** Format: int64 */
      readonly spend_limit_usdmicro: number | null;
      /** Format: int64 */
      readonly spent_usdmicro: number;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly TokenChange: {
      /**
       * Format: int64
       * @description null takes the limit away
       */
      readonly daily_limit_usdmicro?: number | null;
      /**
       * Format: int64
       * @description null takes the limit away
       */
      readonly monthly_limit_usdmicro?: number | null;
      /** @description 1 to 100 characters; the spaces around it are taken away */
      readonly name?: string | null;
    };
    readonly TokenRates: {
      /**
       * Format: int64
       * @description null when these cost as much as the input
       */
      readonly cache_creation: number | null;
      /**
       * Format: int64
       * @description null when these cost as much as the input
       */
      readonly cache_read: number | null;
      /** Format: int64 */
      readonly input: number;
      readonly long_context: components["schemas"]["TokenTier"] | null;
      /**
       * Format: int64
       * @description From how many tokens of input the other prices hold
       */
      readonly long_context_above: number | null;
      /** Format: int64 */
      readonly output: number;
    };
    readonly TokenRow: {
      /** Format: date-time */
      readonly created_at: string;
      /** Format: date-time */
      readonly expires_at: string;
      readonly name: string;
      /** Format: date-time */
      readonly revoked_at: string | null;
      readonly scopes: readonly string[];
      /** @enum {string} */
      readonly status: "active" | "revoked" | "expired";
      /** Format: uuid */
      readonly user_uuid: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly TokenTier: {
      /**
       * Format: int64
       * @description null when these cost as much as the input
       */
      readonly cache_creation: number | null;
      /**
       * Format: int64
       * @description null when these cost as much as the input
       */
      readonly cache_read: number | null;
      /** Format: int64 */
      readonly input: number;
      /** Format: int64 */
      readonly output: number;
    };
    readonly TokensAnswerBody: {
      readonly has_next: boolean;
      readonly items: readonly components["schemas"]["TokenBody"][];
    };
    readonly TransactionBody: {
      /**
       * Format: int64
       * @description Negative for money that left the wallet
       */
      readonly amount_usdmicro: number;
      /** Format: int64 */
      readonly balance_after: number;
      /** Format: int64 */
      readonly balance_before: number;
      /** Format: date-time */
      readonly created_at: string;
      readonly meta: unknown;
      /** Format: uuid */
      readonly transaction_uuid: string;
      /** @enum {string} */
      readonly type: "DEPOSIT" | "WITHDRAW" | "REFUND";
      /** Format: date-time */
      readonly updated_at: string;
    };
    readonly TransactionRow: {
      /**
       * Format: int64
       * @description Negative for money that left the wallet
       */
      readonly amount_usdmicro: number | null;
      /** Format: int64 */
      readonly balance_after: number | null;
      /** Format: int64 */
      readonly balance_before: number | null;
      /** Format: date-time */
      readonly created_at: string;
      /** Format: uuid */
      readonly performed_by_admin_uuid: string | null;
      readonly source: string;
      readonly type: string;
      /**
       * Format: uuid
       * @description The owner of the wallet
       */
      readonly user_uuid: string;
      /** Format: uuid */
      readonly uuid: string;
      /** Format: uuid */
      readonly wallet_uuid: string;
    };
    readonly TransactionsAnswerBody: {
      /**
       * Format: date-time
       * @description That of the wallet
       */
      readonly created_at: string;
      readonly has_next: boolean;
      /** Format: uuid */
      readonly owner_user_uuid: string;
      readonly transactions: readonly components["schemas"]["TransactionBody"][];
      /**
       * Format: date-time
       * @description That of the wallet
       */
      readonly updated_at: string;
      /** Format: uuid */
      readonly wallet_uuid: string;
    };
    readonly TranscriptReport: {
      /** Format: int64 */
      readonly completed: number;
      /** Format: int64 */
      readonly days: number;
      /** Format: int64 */
      readonly failed: number;
      /** Format: int64 */
      readonly processing: number;
      /** Format: int64 */
      readonly total: number;
      /** Format: int64 */
      readonly total_requested_seconds: number;
      /** Format: int64 */
      readonly unique_users: number;
    };
    readonly UsageReport: {
      /** Format: int64 */
      readonly days: number;
      readonly models: readonly components["schemas"]["ModelUsage"][];
      readonly providers: readonly components["schemas"]["ProviderUsage"][];
      /** @description The 20 who paid most */
      readonly top_users: readonly components["schemas"]["UserUsage"][];
    };
    readonly UserRow: {
      /** Format: date-time */
      readonly created_at: string;
      /** Format: uuid */
      readonly default_wallet_uuid: string | null;
      readonly email: string | null;
      readonly is_active: boolean;
      readonly is_verified: boolean;
      readonly name: string | null;
      readonly phone_number: string;
      readonly scopes: readonly string[];
      /** Format: date-time */
      readonly updated_at: string;
      /**
       * Format: uuid
       * @description The same as uuid
       */
      readonly user_uuid: string;
      /** Format: uuid */
      readonly uuid: string;
    };
    readonly UserUsage: {
      readonly charged_usdmicro: number;
      /** Format: int64 */
      readonly requests: number;
      /** Format: int32 */
      readonly user_id: number;
    };
    readonly WalletRow: {
      /** Format: int64 */
      readonly balance_usdmicro: number;
      /** Format: date-time */
      readonly created_at: string;
      readonly is_active: boolean;
      readonly is_locked: boolean;
      readonly name: string;
      /**
       * Format: uuid
       * @description The owner
       */
      readonly user_uuid: string;
      /** Format: uuid */
      readonly uuid: string;
    };
  };
  responses: never;
  parameters: never;
  requestBodies: never;
  headers: never;
  pathItems: never;
}
export type SchemaAccessAnswerBody = components["schemas"]["AccessAnswerBody"];
export type SchemaActivateInputBody =
  components["schemas"]["ActivateInputBody"];
export type SchemaAdminFileBody = components["schemas"]["AdminFileBody"];
export type SchemaAdminFilesAnswerBody =
  components["schemas"]["AdminFilesAnswerBody"];
export type SchemaAdminIdentityAnswerBody =
  components["schemas"]["AdminIdentityAnswerBody"];
export type SchemaAdminLink = components["schemas"]["AdminLink"];
export type SchemaAdminModel = components["schemas"]["AdminModel"];
export type SchemaAdminPageAuditRow =
  components["schemas"]["AdminPageAuditRow"];
export type SchemaAdminPageFileRow = components["schemas"]["AdminPageFileRow"];
export type SchemaAdminPageGenerationRow =
  components["schemas"]["AdminPageGenerationRow"];
export type SchemaAdminPageMessageRow =
  components["schemas"]["AdminPageMessageRow"];
export type SchemaAdminPageModelRow =
  components["schemas"]["AdminPageModelRow"];
export type SchemaAdminPageOperationRow =
  components["schemas"]["AdminPageOperationRow"];
export type SchemaAdminPagePaymentRow =
  components["schemas"]["AdminPagePaymentRow"];
export type SchemaAdminPageProviderRow =
  components["schemas"]["AdminPageProviderRow"];
export type SchemaAdminPageReportBucket =
  components["schemas"]["AdminPageReportBucket"];
export type SchemaAdminPageSessionRow =
  components["schemas"]["AdminPageSessionRow"];
export type SchemaAdminPageSubscriptionRow =
  components["schemas"]["AdminPageSubscriptionRow"];
export type SchemaAdminPageTaskRow = components["schemas"]["AdminPageTaskRow"];
export type SchemaAdminPageTokenRow =
  components["schemas"]["AdminPageTokenRow"];
export type SchemaAdminPageTransactionRow =
  components["schemas"]["AdminPageTransactionRow"];
export type SchemaAdminPageUserRow = components["schemas"]["AdminPageUserRow"];
export type SchemaAdminPageWalletRow =
  components["schemas"]["AdminPageWalletRow"];
export type SchemaAnimator = components["schemas"]["Animator"];
export type SchemaArrangeModelsInputBody =
  components["schemas"]["ArrangeModelsInputBody"];
export type SchemaArrangeRequest = components["schemas"]["ArrangeRequest"];
export type SchemaAuditRow = components["schemas"]["AuditRow"];
export type SchemaBackgroundJob = components["schemas"]["BackgroundJob"];
export type SchemaBackgroundJobCount =
  components["schemas"]["BackgroundJobCount"];
export type SchemaBackgroundJobCounts =
  components["schemas"]["BackgroundJobCounts"];
export type SchemaBackgroundJobFailure =
  components["schemas"]["BackgroundJobFailure"];
export type SchemaBackgroundJobList =
  components["schemas"]["BackgroundJobList"];
export type SchemaBase = components["schemas"]["Base"];
export type SchemaBox = components["schemas"]["Box"];
export type SchemaChallengeAnswerBody =
  components["schemas"]["ChallengeAnswerBody"];
export type SchemaCoded = components["schemas"]["Coded"];
export type SchemaCreditAnswerBody = components["schemas"]["CreditAnswerBody"];
export type SchemaCreditInputBody = components["schemas"]["CreditInputBody"];
export type SchemaCsrfAnswerBody = components["schemas"]["CsrfAnswerBody"];
export type SchemaDeactivateInputBody =
  components["schemas"]["DeactivateInputBody"];
export type SchemaDecidedPurchase = components["schemas"]["DecidedPurchase"];
export type SchemaDecisionInputBody =
  components["schemas"]["DecisionInputBody"];
export type SchemaDecoration = components["schemas"]["Decoration"];
export type SchemaDecorationSelect = components["schemas"]["DecorationSelect"];
export type SchemaDeleteInputBody = components["schemas"]["DeleteInputBody"];
export type SchemaDescribeBody = components["schemas"]["DescribeBody"];
export type SchemaEmoji = components["schemas"]["Emoji"];
export type SchemaFailGeneration = components["schemas"]["FailGeneration"];
export type SchemaFileRow = components["schemas"]["FileRow"];
export type SchemaFill = components["schemas"]["Fill"];
export type SchemaFindGenerationTask =
  components["schemas"]["FindGenerationTask"];
export type SchemaFont = components["schemas"]["Font"];
export type SchemaGenerationReview = components["schemas"]["GenerationReview"];
export type SchemaGenerationRow = components["schemas"]["GenerationRow"];
export type SchemaGradient = components["schemas"]["Gradient"];
export type SchemaImportedLink = components["schemas"]["ImportedLink"];
export type SchemaImportedModel = components["schemas"]["ImportedModel"];
export type SchemaJitter = components["schemas"]["Jitter"];
export type SchemaJobSchedule = components["schemas"]["JobSchedule"];
export type SchemaJobScheduleList = components["schemas"]["JobScheduleList"];
export type SchemaKeyBody = components["schemas"]["KeyBody"];
export type SchemaLayout = components["schemas"]["Layout"];
export type SchemaLetter = components["schemas"]["Letter"];
export type SchemaLinkChange = components["schemas"]["LinkChange"];
export type SchemaLinkPricing = components["schemas"]["LinkPricing"];
export type SchemaLinksBody = components["schemas"]["LinksBody"];
export type SchemaListAnswerBody = components["schemas"]["ListAnswerBody"];
export type SchemaLoginRequest = components["schemas"]["LoginRequest"];
export type SchemaMessageRow = components["schemas"]["MessageRow"];
export type SchemaModeDefinition = components["schemas"]["ModeDefinition"];
export type SchemaModelChange = components["schemas"]["ModelChange"];
export type SchemaModelRow = components["schemas"]["ModelRow"];
export type SchemaModelUsage = components["schemas"]["ModelUsage"];
export type SchemaNewImport = components["schemas"]["NewImport"];
export type SchemaNewLink = components["schemas"]["NewLink"];
export type SchemaNewModel = components["schemas"]["NewModel"];
export type SchemaNewPlan = components["schemas"]["NewPlan"];
export type SchemaNewPricing = components["schemas"]["NewPricing"];
export type SchemaNewProvider = components["schemas"]["NewProvider"];
export type SchemaNewRates = components["schemas"]["NewRates"];
export type SchemaNewTier = components["schemas"]["NewTier"];
export type SchemaNewTokenBody = components["schemas"]["NewTokenBody"];
export type SchemaNewTokenRequest = components["schemas"]["NewTokenRequest"];
export type SchemaOperationRow = components["schemas"]["OperationRow"];
export type SchemaPasswordInputBody =
  components["schemas"]["PasswordInputBody"];
export type SchemaPaymentRow = components["schemas"]["PaymentRow"];
export type SchemaPhoneRequest = components["schemas"]["PhoneRequest"];
export type SchemaPlanBody = components["schemas"]["PlanBody"];
export type SchemaPlanChange = components["schemas"]["PlanChange"];
export type SchemaPlanRow = components["schemas"]["PlanRow"];
export type SchemaPolicyBody = components["schemas"]["PolicyBody"];
export type SchemaPreferInputBody = components["schemas"]["PreferInputBody"];
export type SchemaPresetBody = components["schemas"]["PresetBody"];
export type SchemaPricing = components["schemas"]["Pricing"];
export type SchemaProviderBody = components["schemas"]["ProviderBody"];
export type SchemaProviderChange = components["schemas"]["ProviderChange"];
export type SchemaProviderRow = components["schemas"]["ProviderRow"];
export type SchemaProviderUsage = components["schemas"]["ProviderUsage"];
export type SchemaRefusal = components["schemas"]["Refusal"];
export type SchemaRegisterInputBody =
  components["schemas"]["RegisterInputBody"];
export type SchemaReportBucket = components["schemas"]["ReportBucket"];
export type SchemaResetInputBody = components["schemas"]["ResetInputBody"];
export type SchemaRoleRule = components["schemas"]["RoleRule"];
export type SchemaRoleStyle = components["schemas"]["RoleStyle"];
export type SchemaSelector = components["schemas"]["Selector"];
export type SchemaSentKey = components["schemas"]["SentKey"];
export type SchemaServiceSettings = components["schemas"]["ServiceSettings"];
export type SchemaSessionBody = components["schemas"]["SessionBody"];
export type SchemaSessionRow = components["schemas"]["SessionRow"];
export type SchemaSessionsAnswerBody =
  components["schemas"]["SessionsAnswerBody"];
export type SchemaSetGenerationCost =
  components["schemas"]["SetGenerationCost"];
export type SchemaSetScheduleRequestBody =
  components["schemas"]["SetScheduleRequestBody"];
export type SchemaSettingsBody = components["schemas"]["SettingsBody"];
export type SchemaSettingsChanges = components["schemas"]["SettingsChanges"];
export type SchemaSettingsField = components["schemas"]["SettingsField"];
export type SchemaSettingsList = components["schemas"]["SettingsList"];
export type SchemaSettingsTrial = components["schemas"]["SettingsTrial"];
export type SchemaShadow = components["schemas"]["Shadow"];
export type SchemaSharedPresetBody = components["schemas"]["SharedPresetBody"];
export type SchemaSharedPresetsAnswerBody =
  components["schemas"]["SharedPresetsAnswerBody"];
export type SchemaSharedRequest = components["schemas"]["SharedRequest"];
export type SchemaShown = components["schemas"]["Shown"];
export type SchemaStartAnswerBody = components["schemas"]["StartAnswerBody"];
export type SchemaStateStyle = components["schemas"]["StateStyle"];
export type SchemaStates = components["schemas"]["States"];
export type SchemaStroke = components["schemas"]["Stroke"];
export type SchemaStudioBody = components["schemas"]["StudioBody"];
export type SchemaStudioRequest = components["schemas"]["StudioRequest"];
export type SchemaSubscriptionBody = components["schemas"]["SubscriptionBody"];
export type SchemaSubscriptionRow = components["schemas"]["SubscriptionRow"];
export type SchemaTaskError = components["schemas"]["TaskError"];
export type SchemaTaskMessage = components["schemas"]["TaskMessage"];
export type SchemaTaskRow = components["schemas"]["TaskRow"];
export type SchemaTemplate = components["schemas"]["Template"];
export type SchemaTestAnswerBody = components["schemas"]["TestAnswerBody"];
export type SchemaTierBody = components["schemas"]["TierBody"];
export type SchemaTokenBody = components["schemas"]["TokenBody"];
export type SchemaTokenChange = components["schemas"]["TokenChange"];
export type SchemaTokenRates = components["schemas"]["TokenRates"];
export type SchemaTokenRow = components["schemas"]["TokenRow"];
export type SchemaTokenTier = components["schemas"]["TokenTier"];
export type SchemaTokensAnswerBody = components["schemas"]["TokensAnswerBody"];
export type SchemaTransactionBody = components["schemas"]["TransactionBody"];
export type SchemaTransactionRow = components["schemas"]["TransactionRow"];
export type SchemaTransactionsAnswerBody =
  components["schemas"]["TransactionsAnswerBody"];
export type SchemaTranscriptReport = components["schemas"]["TranscriptReport"];
export type SchemaUsageReport = components["schemas"]["UsageReport"];
export type SchemaUserRow = components["schemas"]["UserRow"];
export type SchemaUserUsage = components["schemas"]["UserUsage"];
export type SchemaWalletRow = components["schemas"]["WalletRow"];
export type $defs = Record<string, never>;
export interface operations {
  readonly admin_ai_gateway_list_generations: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description A part of the id, or of the task id of the provider */
        readonly search?: string;
        readonly status?:
          | "PENDING"
          | "SUBMITTING"
          | "WAITING_RESULT"
          | "PROCESSING_OUTPUT"
          | "COMPLETED"
          | "FAILED"
          | "NEEDS_REVIEW";
        readonly review_reason?: "COST_UNRESOLVED" | "RESULT_UNREADABLE";
        /** @description Whether to leave out those that are COMPLETED or FAILED */
        readonly open_only?: boolean;
        readonly model_uuid?: string;
        readonly provider_uuid?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageGenerationRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["GenerationRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["SetGenerationCost"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["GenerationReview"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["FindGenerationTask"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["GenerationReview"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["FailGeneration"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["GenerationReview"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_ai_gateway_report_requests_daily: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description A part of the id, or of the task id of the provider */
        readonly search?: string;
        readonly status?:
          | "PENDING"
          | "SUBMITTING"
          | "WAITING_RESULT"
          | "PROCESSING_OUTPUT"
          | "COMPLETED"
          | "FAILED"
          | "NEEDS_REVIEW";
        readonly review_reason?: "COST_UNRESOLVED" | "RESULT_UNREADABLE";
        /** @description Whether to leave out those that are COMPLETED or FAILED */
        readonly open_only?: boolean;
        readonly model_uuid?: string;
        readonly provider_uuid?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_ai_gateway_report_requests_models: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description A part of the id, or of the task id of the provider */
        readonly search?: string;
        readonly status?:
          | "PENDING"
          | "SUBMITTING"
          | "WAITING_RESULT"
          | "PROCESSING_OUTPUT"
          | "COMPLETED"
          | "FAILED"
          | "NEEDS_REVIEW";
        readonly review_reason?: "COST_UNRESOLVED" | "RESULT_UNREADABLE";
        /** @description Whether to leave out those that are COMPLETED or FAILED */
        readonly open_only?: boolean;
        readonly model_uuid?: string;
        readonly provider_uuid?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_ai_gateway_report_requests_providers: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description A part of the id, or of the task id of the provider */
        readonly search?: string;
        readonly status?:
          | "PENDING"
          | "SUBMITTING"
          | "WAITING_RESULT"
          | "PROCESSING_OUTPUT"
          | "COMPLETED"
          | "FAILED"
          | "NEEDS_REVIEW";
        readonly review_reason?: "COST_UNRESOLVED" | "RESULT_UNREADABLE";
        /** @description Whether to leave out those that are COMPLETED or FAILED */
        readonly open_only?: boolean;
        readonly model_uuid?: string;
        readonly provider_uuid?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_ai_gateway_report_requests_statuses: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description A part of the id, or of the task id of the provider */
        readonly search?: string;
        readonly status?:
          | "PENDING"
          | "SUBMITTING"
          | "WAITING_RESULT"
          | "PROCESSING_OUTPUT"
          | "COMPLETED"
          | "FAILED"
          | "NEEDS_REVIEW";
        readonly review_reason?: "COST_UNRESOLVED" | "RESULT_UNREADABLE";
        /** @description Whether to leave out those that are COMPLETED or FAILED */
        readonly open_only?: boolean;
        readonly model_uuid?: string;
        readonly provider_uuid?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_ai_registry_list_models: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        /** @description Only models that this provider is linked to */
        readonly provider_uuid?: string;
        /** @description A part of the name */
        readonly search?: string;
        readonly model_owner?:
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
          | "ANTHROPIC"
          | "DEEP_SEEK";
        readonly tag?: string;
        readonly input_type?: "TEXT" | "IMAGE" | "AUDIO" | "VIDEO";
        readonly output_type?: "TEXT" | "IMAGE" | "AUDIO" | "VIDEO";
        readonly is_active?: boolean;
        readonly kind?: "llm" | "media";
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageModelRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["NewModel"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminModel"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["ArrangeModelsInputBody"];
      };
    };
    readonly responses: {
      /** @description No Content */
      readonly 204: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminModel"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["ModelChange"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminModel"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["NewLink"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminModel"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["PreferInputBody"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminModel"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["LinkChange"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminModel"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_ai_registry_list_providers: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        /** @description A part of the name */
        readonly search?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageProviderRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["NewProvider"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ProviderBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ProviderBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["ProviderChange"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ProviderBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_ai_registry_report_models_statuses: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        /** @description Only models that this provider is linked to */
        readonly provider_uuid?: string;
        /** @description A part of the name */
        readonly search?: string;
        readonly model_owner?:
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
          | "ANTHROPIC"
          | "DEEP_SEEK";
        readonly tag?: string;
        readonly input_type?: "TEXT" | "IMAGE" | "AUDIO" | "VIDEO";
        readonly output_type?: "TEXT" | "IMAGE" | "AUDIO" | "VIDEO";
        readonly is_active?: boolean;
        readonly kind?: "llm" | "media";
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_ai_task_report_tasks_daily: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description A part of the id */
        readonly search?: string;
        readonly task_type?: "TEXT" | "IMAGE" | "AUDIO" | "VIDEO";
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_ai_task_report_tasks_types: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description A part of the id */
        readonly search?: string;
        readonly task_type?: "TEXT" | "IMAGE" | "AUDIO" | "VIDEO";
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_ai_task_list_tasks: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description A part of the id */
        readonly search?: string;
        readonly task_type?: "TEXT" | "IMAGE" | "AUDIO" | "VIDEO";
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageTaskRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["TaskRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_ai_task_messages: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
      };
      readonly header?: never;
      readonly path: {
        readonly task_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageMessageRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["TaskMessage"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_auth_list_tokens: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description A part of the name */
        readonly search?: string;
        readonly status?: "active" | "revoked" | "expired";
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageTokenRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description No Content */
      readonly 204: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_auth_audit_events: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        /** @description The admin */
        readonly actor_uuid?: string;
        readonly user_uuid?: string;
        readonly action?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageAuditRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminIdentityAnswerBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_auth_report_tokens_api_tokens: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description A part of the name */
        readonly search?: string;
        readonly status?: "active" | "revoked" | "expired";
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_auth_report_sessions_sessions: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        readonly status?: "active" | "revoked" | "expired";
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_auth_search_sessions: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        readonly status?: "active" | "revoked" | "expired";
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageSessionRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["PhoneRequest"];
      };
    };
    readonly responses: {
      /** @description Accepted */
      readonly 202: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["TestAnswerBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Too Many Requests */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": {
          /** @description 1 to 1000 characters */
          readonly reason: string;
        } | null;
      };
    };
    readonly responses: {
      /** @description No Content */
      readonly 204: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": {
          /** @description 1 to 1000 characters */
          readonly reason: string;
        } | null;
      };
    };
    readonly responses: {
      /** @description No Content */
      readonly 204: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["SessionsAnswerBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": {
          /** @description 1 to 1000 characters */
          readonly reason: string;
        } | null;
      };
    };
    readonly responses: {
      /** @description No Content */
      readonly 204: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": {
          /** @description 1 to 1000 characters */
          readonly reason: string;
        } | null;
      };
    };
    readonly responses: {
      /** @description No Content */
      readonly 204: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Shown"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Shown"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Bad Gateway */
      readonly 502: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Service Unavailable */
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_file_manager_list_files: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        /** @description The owner */
        readonly user_uuid?: string;
        /** @description A part of the name */
        readonly search?: string;
        readonly content_type?: string;
        readonly is_public?: boolean;
        readonly expired?: boolean;
        readonly size_min_bytes?: number;
        readonly size_max_bytes?: number;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageFileRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["DeleteInputBody"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminFilesAnswerBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminFileBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminFileBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["DescribeBody"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminFileBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["LinksBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_file_manager_report_files_content_types: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        /** @description The owner */
        readonly user_uuid?: string;
        /** @description A part of the name */
        readonly search?: string;
        readonly content_type?: string;
        readonly is_public?: boolean;
        readonly expired?: boolean;
        readonly size_min_bytes?: number;
        readonly size_max_bytes?: number;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_file_manager_report_files_daily: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        /** @description The owner */
        readonly user_uuid?: string;
        /** @description A part of the name */
        readonly search?: string;
        readonly content_type?: string;
        readonly is_public?: boolean;
        readonly expired?: boolean;
        readonly size_min_bytes?: number;
        readonly size_max_bytes?: number;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_job_schedules: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["JobScheduleList"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_job_schedules_set: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly kind: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["SetScheduleRequestBody"];
      };
    };
    readonly responses: {
      /** @description No Content */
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
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_job_schedules_reset: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly kind: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description No Content */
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
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_job_schedules_run: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly kind: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description No Content */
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
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_jobs: {
    readonly parameters: {
      readonly query?: {
        readonly state?:
          | "available"
          | "cancelled"
          | "completed"
          | "discarded"
          | "pending"
          | "retryable"
          | "running"
          | "scheduled";
        readonly kind?: string;
        readonly ref?: string;
        readonly before?: number;
        readonly limit?: number;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["BackgroundJobList"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_jobs_counts: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["BackgroundJobCounts"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_jobs_cancel: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly id: number;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description No Content */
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
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_jobs_retry: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly id: number;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description No Content */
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
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["NewPricing"];
      };
    };
    readonly responses: {
      /** @description No Content */
      readonly 204: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Coded"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description No Content */
      readonly 204: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Coded"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["NewImport"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ImportedModel"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json":
            | readonly components["schemas"]["LinkPricing"][]
            | null;
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_llm_gateway_report_usage: {
    readonly parameters: {
      readonly query?: {
        /** @description How many days back */
        readonly days?: number;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["UsageReport"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_payment_report_payments_daily: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description Part of UUID, target or tracking code */
        readonly search?: string;
        readonly financial_status?: "PENDING" | "SUCCEEDED" | "CLOSED";
        readonly fulfillment_status?:
          | "NOT_READY"
          | "PENDING"
          | "SUCCEEDED"
          | "NEEDS_REVIEW";
        readonly target_type?: string;
        readonly amount_min_usdmicro?: number;
        readonly amount_max_usdmicro?: number;
        /** @description Unresolved: not delivered, or paid twice */
        readonly needs_action?: boolean;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_payment_report_payments_statuses: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description Part of UUID, target or tracking code */
        readonly search?: string;
        readonly financial_status?: "PENDING" | "SUCCEEDED" | "CLOSED";
        readonly fulfillment_status?:
          | "NOT_READY"
          | "PENDING"
          | "SUCCEEDED"
          | "NEEDS_REVIEW";
        readonly target_type?: string;
        readonly amount_min_usdmicro?: number;
        readonly amount_max_usdmicro?: number;
        /** @description Unresolved: not delivered, or paid twice */
        readonly needs_action?: boolean;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_payment_list_payments: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description Part of UUID, target or tracking code */
        readonly search?: string;
        readonly financial_status?: "PENDING" | "SUCCEEDED" | "CLOSED";
        readonly fulfillment_status?:
          | "NOT_READY"
          | "PENDING"
          | "SUCCEEDED"
          | "NEEDS_REVIEW";
        readonly target_type?: string;
        readonly amount_min_usdmicro?: number;
        readonly amount_max_usdmicro?: number;
        /** @description Unresolved: not delivered, or paid twice */
        readonly needs_action?: boolean;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPagePaymentRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_payment_redeliver: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly intent_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["DecisionInputBody"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["DecidedPurchase"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_payment_resolve: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly intent_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["DecisionInputBody"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["DecidedPurchase"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["PaymentRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_settings: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["SettingsList"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_settings_save: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly section: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["SettingsChanges"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ServiceSettings"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_settings_check: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly section: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["SettingsTrial"];
      };
    };
    readonly responses: {
      /** @description No Content */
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
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["SharedPresetsAnswerBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["SharedRequest"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["PresetBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["ArrangeRequest"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["SharedPresetsAnswerBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["SharedRequest"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["PresetBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description No Content */
      readonly 204: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_studio_report_transcripts: {
    readonly parameters: {
      readonly query?: {
        /** @description How many days back */
        readonly days?: number;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["TranscriptReport"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_subscription_activate_user_subscription: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        /** @description It is done once for each key */
        readonly "Idempotency-Key": string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["ActivateInputBody"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["SubscriptionBody"];
        };
      };
      /** @description Bad Request */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Upgrade Required */
      readonly 426: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_subscription_deactivate_user_subscription: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        /** @description It is done once for each key */
        readonly "Idempotency-Key": string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["DeactivateInputBody"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["SubscriptionBody"];
        };
      };
      /** @description Bad Request */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_subscription_list_operations: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        /** @description The admin */
        readonly actor_uuid?: string;
        readonly user_uuid?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageOperationRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_subscription_list_plans: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        /** @description A part of a name */
        readonly search?: string;
        readonly is_active?: boolean;
        readonly is_default?: boolean;
        readonly kind?: "core" | "caption";
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ListAnswerBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["NewPlan"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["PlanBody"];
        };
      };
      /** @description Bad Request */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["PlanRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["PlanChange"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["PlanBody"];
        };
      };
      /** @description Bad Request */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_subscription_report_subscriptions_expirations: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        readonly plan_uuid?: string;
        /** @description A part of the name of the plan */
        readonly search?: string;
        readonly kind?: "core" | "caption";
        readonly status?: "active" | "expired" | "replaced" | "scheduled";
        readonly expires_from?: string;
        /** @description Not included */
        readonly expires_to?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_subscription_report_subscriptions_plans: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        readonly plan_uuid?: string;
        /** @description A part of the name of the plan */
        readonly search?: string;
        readonly kind?: "core" | "caption";
        readonly status?: "active" | "expired" | "replaced" | "scheduled";
        readonly expires_from?: string;
        /** @description Not included */
        readonly expires_to?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_subscription_list_subscriptions: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        readonly plan_uuid?: string;
        /** @description A part of the name of the plan */
        readonly search?: string;
        readonly kind?: "core" | "caption";
        readonly status?: "active" | "expired" | "replaced" | "scheduled";
        readonly expires_from?: string;
        /** @description Not included */
        readonly expires_to?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageSubscriptionRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["SubscriptionRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_user_list_users: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        /** @description The same as user_uuid */
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description A part of the name, the email or the phone number */
        readonly search?: string;
        readonly is_active?: boolean;
        readonly is_verified?: boolean;
        readonly role?: "user" | "admin" | "superadmin";
        /** @description A plan that the user has now */
        readonly plan_uuid?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageUserRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_hard_delete_user: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["PhoneRequest"];
      };
    };
    readonly responses: {
      /** @description No Content */
      readonly 204: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_user_report_users_daily: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        /** @description The same as user_uuid */
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description A part of the name, the email or the phone number */
        readonly search?: string;
        readonly is_active?: boolean;
        readonly is_verified?: boolean;
        readonly role?: "user" | "admin" | "superadmin";
        /** @description A plan that the user has now */
        readonly plan_uuid?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_user_report_users_statuses: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        /** @description The same as user_uuid */
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description A part of the name, the email or the phone number */
        readonly search?: string;
        readonly is_active?: boolean;
        readonly is_verified?: boolean;
        readonly role?: "user" | "admin" | "superadmin";
        /** @description A plan that the user has now */
        readonly plan_uuid?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_user_report_users_verification: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        /** @description The same as user_uuid */
        readonly resource_uuid?: string;
        readonly user_uuid?: string;
        /** @description A part of the name, the email or the phone number */
        readonly search?: string;
        readonly is_active?: boolean;
        readonly is_verified?: boolean;
        readonly role?: "user" | "admin" | "superadmin";
        /** @description A plan that the user has now */
        readonly plan_uuid?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["UserRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_wallet_list_transactions: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        /** @description The owner of the wallet */
        readonly user_uuid?: string;
        readonly wallet_uuid?: string;
        readonly performed_by_admin_uuid?: string;
        /** @description A part of the UUID */
        readonly search?: string;
        readonly type?: "DEPOSIT" | "WITHDRAW" | "REFUND";
        readonly source?:
          | "admin"
          | "ai_gateway_request"
          | "ai_task_message"
          | "llm_gateway_request"
          | "subscription";
        readonly direction?: "credit" | "debit";
        readonly amount_min_usdmicro?: number;
        readonly amount_max_usdmicro?: number;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageTransactionRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_wallet_report_wallets_balances: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        /** @description The owner */
        readonly user_uuid?: string;
        /** @description A part of the name or the UUID */
        readonly search?: string;
        readonly is_active?: boolean;
        readonly is_locked?: boolean;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_wallet_report_transactions_daily: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        /** @description The owner of the wallet */
        readonly user_uuid?: string;
        readonly wallet_uuid?: string;
        readonly performed_by_admin_uuid?: string;
        /** @description A part of the UUID */
        readonly search?: string;
        readonly type?: "DEPOSIT" | "WITHDRAW" | "REFUND";
        readonly source?:
          | "admin"
          | "ai_gateway_request"
          | "ai_task_message"
          | "llm_gateway_request"
          | "subscription";
        readonly direction?: "credit" | "debit";
        readonly amount_min_usdmicro?: number;
        readonly amount_max_usdmicro?: number;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_wallet_report_transactions_directions: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        /** @description The owner of the wallet */
        readonly user_uuid?: string;
        readonly wallet_uuid?: string;
        readonly performed_by_admin_uuid?: string;
        /** @description A part of the UUID */
        readonly search?: string;
        readonly type?: "DEPOSIT" | "WITHDRAW" | "REFUND";
        readonly source?:
          | "admin"
          | "ai_gateway_request"
          | "ai_task_message"
          | "llm_gateway_request"
          | "subscription";
        readonly direction?: "credit" | "debit";
        readonly amount_min_usdmicro?: number;
        readonly amount_max_usdmicro?: number;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_wallet_report_transactions_sources: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        /** @description The owner of the wallet */
        readonly user_uuid?: string;
        readonly wallet_uuid?: string;
        readonly performed_by_admin_uuid?: string;
        /** @description A part of the UUID */
        readonly search?: string;
        readonly type?: "DEPOSIT" | "WITHDRAW" | "REFUND";
        readonly source?:
          | "admin"
          | "ai_gateway_request"
          | "ai_task_message"
          | "llm_gateway_request"
          | "subscription";
        readonly direction?: "credit" | "debit";
        readonly amount_min_usdmicro?: number;
        readonly amount_max_usdmicro?: number;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageReportBucket"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["PolicyBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["PolicyBody"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["PolicyBody"];
        };
      };
      /** @description Bad Request */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_wallet_list_wallets: {
    readonly parameters: {
      readonly query?: {
        readonly offset?: number;
        readonly limit?: number;
        /** @description A report is in the order of its keys */
        readonly sort?: "-created_at" | "created_at";
        readonly created_from?: string;
        /** @description Not included */
        readonly created_to?: string;
        readonly resource_uuid?: string;
        /** @description The owner */
        readonly user_uuid?: string;
        /** @description A part of the name or the UUID */
        readonly search?: string;
        readonly is_active?: boolean;
        readonly is_locked?: boolean;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AdminPageWalletRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["WalletRow"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_wallets_charge_wallet: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        /** @description The money is added once for each key */
        readonly "Idempotency-Key": string;
      };
      readonly path: {
        readonly wallet_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly "application/json": components["schemas"]["CreditInputBody"];
      };
    };
    readonly responses: {
      /** @description Created */
      readonly 201: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["CreditAnswerBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly admin_wallets_get_wallet_transactions: {
    readonly parameters: {
      readonly query: {
        readonly type?: "DEPOSIT" | "WITHDRAW" | "REFUND";
        readonly source?:
          | "admin"
          | "ai_gateway_request"
          | "ai_task_message"
          | "llm_gateway_request"
          | "subscription";
        readonly offset?: number;
        readonly limit?: number;
        readonly user_uuid: string;
      };
      readonly header?: never;
      readonly path: {
        readonly wallet_uuid: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["TransactionsAnswerBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Forbidden */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["TokensAnswerBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["NewTokenRequest"];
      };
    };
    readonly responses: {
      /** @description Created */
      readonly 201: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["NewTokenBody"];
        };
      };
      /** @description Bad Request */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Conflict */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Too Many Requests */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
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
      /** @description No Content */
      readonly 204: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
        readonly "application/json": components["schemas"]["TokenChange"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["TokenBody"];
        };
      };
      /** @description Bad Request */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Not Found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ChallengeAnswerBody"];
        };
      };
      /** @description Bad Request */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Too Many Requests */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly auth_csrf: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: {
        /** @description Set by this service; a script cannot read it */
        readonly refresh_token_cookie?: string;
      };
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["CsrfAnswerBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly "Set-Cookie"?: string;
          readonly "X-CSRF-TOKEN"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AccessAnswerBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Too Many Requests */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly auth_logout: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: {
        /** @description Required. The value from the header of the last refresh, or from GET /auth/csrf */
        readonly "X-CSRF-TOKEN"?: string;
      };
      readonly path?: never;
      readonly cookie?: {
        /** @description Set by this service; a script cannot read it */
        readonly refresh_token_cookie?: string;
      };
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description No Content */
      readonly 204: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly "Set-Cookie"?: string;
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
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
      /** @description No Content */
      readonly 204: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly "Set-Cookie"?: string;
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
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
        readonly "application/json": components["schemas"]["PasswordInputBody"];
      };
    };
    readonly responses: {
      /** @description No Content */
      readonly 204: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly "Set-Cookie"?: string;
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Too Many Requests */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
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
        readonly "application/json": components["schemas"]["PhoneRequest"];
      };
    };
    readonly responses: {
      /** @description Created */
      readonly 201: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ChallengeAnswerBody"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Too Many Requests */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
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
        readonly "application/json": components["schemas"]["ResetInputBody"];
      };
    };
    readonly responses: {
      /** @description No Content */
      readonly 204: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Bad Request */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Too Many Requests */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
    };
  };
  readonly auth_refresh: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: {
        /** @description Required. The value from the header of the last refresh, or from GET /auth/csrf */
        readonly "X-CSRF-TOKEN"?: string;
      };
      readonly path?: never;
      readonly cookie?: {
        /** @description Set by this service; a script cannot read it */
        readonly refresh_token_cookie?: string;
      };
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly "Set-Cookie"?: string;
          readonly "X-CSRF-TOKEN"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AccessAnswerBody"];
        };
      };
      /** @description Unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Too Many Requests */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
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
        readonly "application/json": components["schemas"]["PhoneRequest"];
      };
    };
    readonly responses: {
      /** @description Created */
      readonly 201: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["ChallengeAnswerBody"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Too Many Requests */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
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
        readonly "application/json": components["schemas"]["RegisterInputBody"];
      };
    };
    readonly responses: {
      /** @description Created */
      readonly 201: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly "Set-Cookie"?: string;
          readonly "X-CSRF-TOKEN"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["AccessAnswerBody"];
        };
      };
      /** @description Bad Request */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Too Many Requests */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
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
        readonly "application/json": components["schemas"]["PhoneRequest"];
      };
    };
    readonly responses: {
      /** @description OK */
      readonly 200: {
        headers: {
          readonly "Cache-Control"?: string;
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["StartAnswerBody"];
        };
      };
      /** @description Unprocessable Entity */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Too Many Requests */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
        };
      };
      /** @description Internal Server Error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly "application/json": components["schemas"]["Refusal"];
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
export const pathsApiAdminV1AiGatewayGenerationsGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-gateway/generations"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AiGatewayGenerationsGetParametersQueryStatusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-gateway/generations"]["get"]["parameters"]["query"]["status"]
> = [
  "PENDING",
  "SUBMITTING",
  "WAITING_RESULT",
  "PROCESSING_OUTPUT",
  "COMPLETED",
  "FAILED",
  "NEEDS_REVIEW",
];
export const pathsApiAdminV1AiGatewayGenerationsGetParametersQueryReview_reasonValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-gateway/generations"]["get"]["parameters"]["query"]["review_reason"]
> = ["COST_UNRESOLVED", "RESULT_UNREADABLE"];
export const pathsApiAdminV1AiGatewayReportsDailyGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-gateway/reports/daily"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AiGatewayReportsDailyGetParametersQueryStatusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-gateway/reports/daily"]["get"]["parameters"]["query"]["status"]
> = [
  "PENDING",
  "SUBMITTING",
  "WAITING_RESULT",
  "PROCESSING_OUTPUT",
  "COMPLETED",
  "FAILED",
  "NEEDS_REVIEW",
];
export const pathsApiAdminV1AiGatewayReportsDailyGetParametersQueryReview_reasonValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-gateway/reports/daily"]["get"]["parameters"]["query"]["review_reason"]
> = ["COST_UNRESOLVED", "RESULT_UNREADABLE"];
export const pathsApiAdminV1AiGatewayReportsModelsGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-gateway/reports/models"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AiGatewayReportsModelsGetParametersQueryStatusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-gateway/reports/models"]["get"]["parameters"]["query"]["status"]
> = [
  "PENDING",
  "SUBMITTING",
  "WAITING_RESULT",
  "PROCESSING_OUTPUT",
  "COMPLETED",
  "FAILED",
  "NEEDS_REVIEW",
];
export const pathsApiAdminV1AiGatewayReportsModelsGetParametersQueryReview_reasonValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-gateway/reports/models"]["get"]["parameters"]["query"]["review_reason"]
> = ["COST_UNRESOLVED", "RESULT_UNREADABLE"];
export const pathsApiAdminV1AiGatewayReportsProvidersGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-gateway/reports/providers"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AiGatewayReportsProvidersGetParametersQueryStatusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-gateway/reports/providers"]["get"]["parameters"]["query"]["status"]
> = [
  "PENDING",
  "SUBMITTING",
  "WAITING_RESULT",
  "PROCESSING_OUTPUT",
  "COMPLETED",
  "FAILED",
  "NEEDS_REVIEW",
];
export const pathsApiAdminV1AiGatewayReportsProvidersGetParametersQueryReview_reasonValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-gateway/reports/providers"]["get"]["parameters"]["query"]["review_reason"]
> = ["COST_UNRESOLVED", "RESULT_UNREADABLE"];
export const pathsApiAdminV1AiGatewayReportsStatusesGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-gateway/reports/statuses"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AiGatewayReportsStatusesGetParametersQueryStatusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-gateway/reports/statuses"]["get"]["parameters"]["query"]["status"]
> = [
  "PENDING",
  "SUBMITTING",
  "WAITING_RESULT",
  "PROCESSING_OUTPUT",
  "COMPLETED",
  "FAILED",
  "NEEDS_REVIEW",
];
export const pathsApiAdminV1AiGatewayReportsStatusesGetParametersQueryReview_reasonValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-gateway/reports/statuses"]["get"]["parameters"]["query"]["review_reason"]
> = ["COST_UNRESOLVED", "RESULT_UNREADABLE"];
export const pathsApiAdminV1AiRegistryModelsGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-registry/models"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AiRegistryModelsGetParametersQueryModel_ownerValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-registry/models"]["get"]["parameters"]["query"]["model_owner"]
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
  "DEEP_SEEK",
];
export const pathsApiAdminV1AiRegistryModelsGetParametersQueryInput_typeValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-registry/models"]["get"]["parameters"]["query"]["input_type"]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const pathsApiAdminV1AiRegistryModelsGetParametersQueryOutput_typeValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-registry/models"]["get"]["parameters"]["query"]["output_type"]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const pathsApiAdminV1AiRegistryModelsGetParametersQueryKindValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-registry/models"]["get"]["parameters"]["query"]["kind"]
> = ["llm", "media"];
export const pathsApiAdminV1AiRegistryProvidersGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-registry/providers"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AiRegistryReportsStatusesGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-registry/reports/statuses"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AiRegistryReportsStatusesGetParametersQueryModel_ownerValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-registry/reports/statuses"]["get"]["parameters"]["query"]["model_owner"]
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
  "DEEP_SEEK",
];
export const pathsApiAdminV1AiRegistryReportsStatusesGetParametersQueryInput_typeValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-registry/reports/statuses"]["get"]["parameters"]["query"]["input_type"]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const pathsApiAdminV1AiRegistryReportsStatusesGetParametersQueryOutput_typeValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-registry/reports/statuses"]["get"]["parameters"]["query"]["output_type"]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const pathsApiAdminV1AiRegistryReportsStatusesGetParametersQueryKindValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-registry/reports/statuses"]["get"]["parameters"]["query"]["kind"]
> = ["llm", "media"];
export const pathsApiAdminV1AiTaskReportsDailyGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-task/reports/daily"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AiTaskReportsDailyGetParametersQueryTask_typeValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-task/reports/daily"]["get"]["parameters"]["query"]["task_type"]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const pathsApiAdminV1AiTaskReportsTypesGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-task/reports/types"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AiTaskReportsTypesGetParametersQueryTask_typeValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-task/reports/types"]["get"]["parameters"]["query"]["task_type"]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const pathsApiAdminV1AiTaskTasksGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-task/tasks"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AiTaskTasksGetParametersQueryTask_typeValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-task/tasks"]["get"]["parameters"]["query"]["task_type"]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const pathsApiAdminV1AiTaskTasksTask_uuidMessagesGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/ai-task/tasks/{task_uuid}/messages"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AuthApiTokensGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/auth/api-tokens"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AuthApiTokensGetParametersQueryStatusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/auth/api-tokens"]["get"]["parameters"]["query"]["status"]
> = ["active", "revoked", "expired"];
export const pathsApiAdminV1AuthAuditEventsGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/auth/audit-events"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AuthReportsApiTokensGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/auth/reports/api-tokens"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AuthReportsApiTokensGetParametersQueryStatusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/auth/reports/api-tokens"]["get"]["parameters"]["query"]["status"]
> = ["active", "revoked", "expired"];
export const pathsApiAdminV1AuthReportsSessionsGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/auth/reports/sessions"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AuthReportsSessionsGetParametersQueryStatusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/auth/reports/sessions"]["get"]["parameters"]["query"]["status"]
> = ["active", "revoked", "expired"];
export const pathsApiAdminV1AuthSessionsGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/auth/sessions"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1AuthSessionsGetParametersQueryStatusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/auth/sessions"]["get"]["parameters"]["query"]["status"]
> = ["active", "revoked", "expired"];
export const pathsApiAdminV1FileManagerFilesGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/file-manager/files"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1FileManagerReportsContentTypesGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/file-manager/reports/content-types"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1FileManagerReportsDailyGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/file-manager/reports/daily"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1JobsGetParametersQueryStateValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/jobs"]["get"]["parameters"]["query"]["state"]
> = [
  "available",
  "cancelled",
  "completed",
  "discarded",
  "pending",
  "retryable",
  "running",
  "scheduled",
];
export const pathsApiAdminV1PaymentReportsDailyGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/payment/reports/daily"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1PaymentReportsDailyGetParametersQueryFinancial_statusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/payment/reports/daily"]["get"]["parameters"]["query"]["financial_status"]
> = ["PENDING", "SUCCEEDED", "CLOSED"];
export const pathsApiAdminV1PaymentReportsDailyGetParametersQueryFulfillment_statusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/payment/reports/daily"]["get"]["parameters"]["query"]["fulfillment_status"]
> = ["NOT_READY", "PENDING", "SUCCEEDED", "NEEDS_REVIEW"];
export const pathsApiAdminV1PaymentReportsStatusesGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/payment/reports/statuses"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1PaymentReportsStatusesGetParametersQueryFinancial_statusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/payment/reports/statuses"]["get"]["parameters"]["query"]["financial_status"]
> = ["PENDING", "SUCCEEDED", "CLOSED"];
export const pathsApiAdminV1PaymentReportsStatusesGetParametersQueryFulfillment_statusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/payment/reports/statuses"]["get"]["parameters"]["query"]["fulfillment_status"]
> = ["NOT_READY", "PENDING", "SUCCEEDED", "NEEDS_REVIEW"];
export const pathsApiAdminV1PaymentsGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/payments"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1PaymentsGetParametersQueryFinancial_statusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/payments"]["get"]["parameters"]["query"]["financial_status"]
> = ["PENDING", "SUCCEEDED", "CLOSED"];
export const pathsApiAdminV1PaymentsGetParametersQueryFulfillment_statusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/payments"]["get"]["parameters"]["query"]["fulfillment_status"]
> = ["NOT_READY", "PENDING", "SUCCEEDED", "NEEDS_REVIEW"];
export const pathsApiAdminV1SubscriptionOperationsGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/subscription/operations"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1SubscriptionPlansGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/subscription/plans"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1SubscriptionPlansGetParametersQueryKindValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/subscription/plans"]["get"]["parameters"]["query"]["kind"]
> = ["core", "caption"];
export const pathsApiAdminV1SubscriptionReportsExpirationsGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/subscription/reports/expirations"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1SubscriptionReportsExpirationsGetParametersQueryKindValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/subscription/reports/expirations"]["get"]["parameters"]["query"]["kind"]
> = ["core", "caption"];
export const pathsApiAdminV1SubscriptionReportsExpirationsGetParametersQueryStatusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/subscription/reports/expirations"]["get"]["parameters"]["query"]["status"]
> = ["active", "expired", "replaced", "scheduled"];
export const pathsApiAdminV1SubscriptionReportsPlansGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/subscription/reports/plans"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1SubscriptionReportsPlansGetParametersQueryKindValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/subscription/reports/plans"]["get"]["parameters"]["query"]["kind"]
> = ["core", "caption"];
export const pathsApiAdminV1SubscriptionReportsPlansGetParametersQueryStatusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/subscription/reports/plans"]["get"]["parameters"]["query"]["status"]
> = ["active", "expired", "replaced", "scheduled"];
export const pathsApiAdminV1SubscriptionsGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/subscriptions"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1SubscriptionsGetParametersQueryKindValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/subscriptions"]["get"]["parameters"]["query"]["kind"]
> = ["core", "caption"];
export const pathsApiAdminV1SubscriptionsGetParametersQueryStatusValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/subscriptions"]["get"]["parameters"]["query"]["status"]
> = ["active", "expired", "replaced", "scheduled"];
export const pathsApiAdminV1UsersGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/users"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1UsersGetParametersQueryRoleValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/users"]["get"]["parameters"]["query"]["role"]
> = ["user", "admin", "superadmin"];
export const pathsApiAdminV1UsersReportsDailyGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/users/reports/daily"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1UsersReportsDailyGetParametersQueryRoleValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/users/reports/daily"]["get"]["parameters"]["query"]["role"]
> = ["user", "admin", "superadmin"];
export const pathsApiAdminV1UsersReportsStatusesGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/users/reports/statuses"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1UsersReportsStatusesGetParametersQueryRoleValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/users/reports/statuses"]["get"]["parameters"]["query"]["role"]
> = ["user", "admin", "superadmin"];
export const pathsApiAdminV1UsersReportsVerificationGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/users/reports/verification"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1UsersReportsVerificationGetParametersQueryRoleValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/users/reports/verification"]["get"]["parameters"]["query"]["role"]
> = ["user", "admin", "superadmin"];
export const pathsApiAdminV1WalletTransactionsGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet-transactions"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1WalletTransactionsGetParametersQueryTypeValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet-transactions"]["get"]["parameters"]["query"]["type"]
> = ["DEPOSIT", "WITHDRAW", "REFUND"];
export const pathsApiAdminV1WalletTransactionsGetParametersQuerySourceValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet-transactions"]["get"]["parameters"]["query"]["source"]
> = [
  "admin",
  "ai_gateway_request",
  "ai_task_message",
  "llm_gateway_request",
  "subscription",
];
export const pathsApiAdminV1WalletTransactionsGetParametersQueryDirectionValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet-transactions"]["get"]["parameters"]["query"]["direction"]
> = ["credit", "debit"];
export const pathsApiAdminV1WalletReportsBalancesGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/balances"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1WalletReportsDailyGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/daily"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1WalletReportsDailyGetParametersQueryTypeValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/daily"]["get"]["parameters"]["query"]["type"]
> = ["DEPOSIT", "WITHDRAW", "REFUND"];
export const pathsApiAdminV1WalletReportsDailyGetParametersQuerySourceValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/daily"]["get"]["parameters"]["query"]["source"]
> = [
  "admin",
  "ai_gateway_request",
  "ai_task_message",
  "llm_gateway_request",
  "subscription",
];
export const pathsApiAdminV1WalletReportsDailyGetParametersQueryDirectionValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/daily"]["get"]["parameters"]["query"]["direction"]
> = ["credit", "debit"];
export const pathsApiAdminV1WalletReportsDirectionsGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/directions"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1WalletReportsDirectionsGetParametersQueryTypeValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/directions"]["get"]["parameters"]["query"]["type"]
> = ["DEPOSIT", "WITHDRAW", "REFUND"];
export const pathsApiAdminV1WalletReportsDirectionsGetParametersQuerySourceValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/directions"]["get"]["parameters"]["query"]["source"]
> = [
  "admin",
  "ai_gateway_request",
  "ai_task_message",
  "llm_gateway_request",
  "subscription",
];
export const pathsApiAdminV1WalletReportsDirectionsGetParametersQueryDirectionValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/directions"]["get"]["parameters"]["query"]["direction"]
> = ["credit", "debit"];
export const pathsApiAdminV1WalletReportsSourcesGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/sources"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1WalletReportsSourcesGetParametersQueryTypeValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/sources"]["get"]["parameters"]["query"]["type"]
> = ["DEPOSIT", "WITHDRAW", "REFUND"];
export const pathsApiAdminV1WalletReportsSourcesGetParametersQuerySourceValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/sources"]["get"]["parameters"]["query"]["source"]
> = [
  "admin",
  "ai_gateway_request",
  "ai_task_message",
  "llm_gateway_request",
  "subscription",
];
export const pathsApiAdminV1WalletReportsSourcesGetParametersQueryDirectionValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallet/reports/sources"]["get"]["parameters"]["query"]["direction"]
> = ["credit", "debit"];
export const pathsApiAdminV1WalletsGetParametersQuerySortValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallets"]["get"]["parameters"]["query"]["sort"]
> = ["-created_at", "created_at"];
export const pathsApiAdminV1WalletsWallet_uuidTransactionsGetParametersQueryTypeValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallets/{wallet_uuid}/transactions"]["get"]["parameters"]["query"]["type"]
> = ["DEPOSIT", "WITHDRAW", "REFUND"];
export const pathsApiAdminV1WalletsWallet_uuidTransactionsGetParametersQuerySourceValues: ReadonlyArray<
  FlattenedDeepRequired<paths>["/api/admin/v1/wallets/{wallet_uuid}/transactions"]["get"]["parameters"]["query"]["source"]
> = [
  "admin",
  "ai_gateway_request",
  "ai_task_message",
  "llm_gateway_request",
  "subscription",
];
export const accessAnswerBodyToken_typeValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["AccessAnswerBody"]["token_type"]
> = ["bearer"];
export const adminModelSupported_inputsValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["AdminModel"]["supported_inputs"][number]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const adminModelSupported_outputsValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["AdminModel"]["supported_outputs"][number]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const animatorAfterValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Animator"]["after"]
> = ["revert", "keep"];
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
export const animatorFromValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Animator"]["from"]
> = ["page", "word"];
export const animatorTriggerValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Animator"]["trigger"]
> = ["enter", "exit", "active", "loop"];
export const deactivateInputBodyKindValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["DeactivateInputBody"]["kind"]
> = ["core", "caption"];
export const decidedPurchaseFulfillment_statusValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["DecidedPurchase"]["fulfillment_status"]
> = ["NOT_READY", "PENDING", "SUCCEEDED", "NEEDS_REVIEW"];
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
export const decorationSelectStatesValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["DecorationSelect"]["states"][number]
> = ["upcoming", "active", "spoken"];
export const generationReviewReview_reasonValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["GenerationReview"]["review_reason"]
> = ["COST_UNRESOLVED", "RESULT_UNREADABLE"];
export const generationReviewStatusValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["GenerationReview"]["status"]
> = [
  "PENDING",
  "SUBMITTING",
  "WAITING_RESULT",
  "PROCESSING_OUTPUT",
  "COMPLETED",
  "FAILED",
  "NEEDS_REVIEW",
];
export const generationRowReview_reasonValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["GenerationRow"]["review_reason"]
> = ["COST_UNRESOLVED", "RESULT_UNREADABLE"];
export const generationRowStatusValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["GenerationRow"]["status"]
> = [
  "PENDING",
  "SUBMITTING",
  "WAITING_RESULT",
  "PROCESSING_OUTPUT",
  "COMPLETED",
  "FAILED",
  "NEEDS_REVIEW",
];
export const keyBodyUnavailable_reasonValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["KeyBody"]["unavailable_reason"]
> = ["OUT_OF_CREDIT", "AUTH_FAILED"];
export const layoutAnchorValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Layout"]["anchor"]
> = ["top", "middle", "bottom"];
export const layoutPagingValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Layout"]["paging"]
> = ["word", "sentence", "auto"];
export const layoutSafeZoneValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Layout"]["safeZone"]
> = ["none", "reels"];
export const letterAlignValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Letter"]["align"]
> = ["center", "left", "right"];
export const modelChangeModel_ownerValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["ModelChange"]["model_owner"]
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
  "DEEP_SEEK",
];
export const modelChangeSupported_inputsValues: ReadonlyArray<
  NonNullable<
    FlattenedDeepRequired<components>["schemas"]["ModelChange"]["supported_inputs"]
  >[number]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const modelChangeSupported_outputsValues: ReadonlyArray<
  NonNullable<
    FlattenedDeepRequired<components>["schemas"]["ModelChange"]["supported_outputs"]
  >[number]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const modelRowSupported_inputsValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["ModelRow"]["supported_inputs"][number]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const modelRowSupported_outputsValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["ModelRow"]["supported_outputs"][number]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const newModelModel_ownerValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["NewModel"]["model_owner"]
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
  "DEEP_SEEK",
];
export const newModelSupported_inputsValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["NewModel"]["supported_inputs"][number]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const newModelSupported_outputsValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["NewModel"]["supported_outputs"][number]
> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const newPlanKindValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["NewPlan"]["kind"]
> = ["core", "caption"];
export const newPricingProtocolValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["NewPricing"]["protocol"]
> = ["openai_chat", "openai_responses", "anthropic_messages"];
export const newPricingProtocolsValues: ReadonlyArray<
  NonNullable<
    FlattenedDeepRequired<components>["schemas"]["NewPricing"]["protocols"]
  >[number]
> = ["openai_chat", "openai_responses", "anthropic_messages"];
export const newProviderNameValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["NewProvider"]["name"]
> = ["RUNWARE", "AIMLAPI", "KIE", "OPENAI", "GOOGLE", "OPENROUTER"];
export const newTokenBodyScopesValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["NewTokenBody"]["scopes"][number]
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
export const newTokenBodyToken_typeValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["NewTokenBody"]["token_type"]
> = ["bearer"];
export const newTokenRequestScopesValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["NewTokenRequest"]["scopes"][number]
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
export const planBodyCurrencyValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["PlanBody"]["currency"]
> = ["IRR"];
export const planBodyKindValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["PlanBody"]["kind"]
> = ["core", "caption"];
export const planRowKindValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["PlanRow"]["kind"]
> = ["core", "caption"];
export const pricingProtocolValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Pricing"]["protocol"]
> = ["openai_chat", "openai_responses", "anthropic_messages"];
export const pricingProtocolsValues: ReadonlyArray<
  NonNullable<
    FlattenedDeepRequired<components>["schemas"]["Pricing"]["protocols"]
  >[number]
> = ["openai_chat", "openai_responses", "anthropic_messages"];
export const providerBodyUnavailable_reasonValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["ProviderBody"]["unavailable_reason"]
> = ["OUT_OF_CREDIT", "AUTH_FAILED"];
export const providerChangeUnavailable_reasonValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["ProviderChange"]["unavailable_reason"]
> = ["OUT_OF_CREDIT", "AUTH_FAILED"];
export const providerRowUnavailable_reasonValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["ProviderRow"]["unavailable_reason"]
> = ["OUT_OF_CREDIT", "AUTH_FAILED"];
export const roleRuleWhenValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["RoleRule"]["when"]
> = ["number", "longest", "last"];
export const selectorPositionValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Selector"]["position"]
> = ["any", "first", "last", "odd", "even"];
export const selectorScopeValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Selector"]["scope"]
> = ["page", "line", "word", "char"];
export const selectorStatesValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Selector"]["states"][number]
> = ["upcoming", "active", "spoken"];
export const sessionRowStatusValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["SessionRow"]["status"]
> = ["active", "revoked", "expired"];
export const settingsFieldKindValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["SettingsField"]["kind"]
> = ["text", "address", "money", "percent", "switch", "number", "origins"];
export const sharedRequestSchema_versionValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["SharedRequest"]["schema_version"]
> = [1];
export const shownFrom_currencyValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Shown"]["from_currency"]
> = ["USD", "IRR", "USDMICRO"];
export const shownTo_currencyValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Shown"]["to_currency"]
> = ["USD", "IRR", "USDMICRO"];
export const startAnswerBodyNext_stepValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["StartAnswerBody"]["next_step"]
> = ["password", "registration"];
export const subscriptionRowKindValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["SubscriptionRow"]["kind"]
> = ["core", "caption"];
export const subscriptionRowStatusValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["SubscriptionRow"]["status"]
> = ["active", "expired", "replaced", "scheduled"];
export const taskErrorActionValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["TaskError"]["action"]
> = ["MODIFY_INPUT", "RETRY_LATER", "RETRY_NOW", "CONTACT_SUPPORT"];
export const taskErrorReasonValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["TaskError"]["reason"]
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
export const taskMessageRoleValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["TaskMessage"]["role"]
> = ["SYSTEM", "USER", "ASSISTANT", "TOOL", "FUNCTION", "INLINE"];
export const taskMessageTask_statusValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["TaskMessage"]["task_status"]
> = ["PENDING", "IN_PROGRESS", "SUCCESS", "FAILED"];
export const templateVersionValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["Template"]["version"]
> = [1];
export const testAnswerBodyStatusValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["TestAnswerBody"]["status"]
> = ["queued"];
export const tokenBodyScopesValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["TokenBody"]["scopes"][number]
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
export const tokenRowStatusValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["TokenRow"]["status"]
> = ["active", "revoked", "expired"];
export const transactionBodyTypeValues: ReadonlyArray<
  FlattenedDeepRequired<components>["schemas"]["TransactionBody"]["type"]
> = ["DEPOSIT", "WITHDRAW", "REFUND"];
