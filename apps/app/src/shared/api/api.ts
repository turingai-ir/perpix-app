export interface paths {
    readonly "/api/v1/ai-registry/models": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * List Models
         * @description The models to make something with, in the order of the catalog. It needs no account.
         */
        readonly get: operations["ai_registry_list_models"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/ai-registry/models/{ai_model_uuid}": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly ai_model_uuid: string;
            };
            readonly cookie?: never;
        };
        /** Get Model */
        readonly get: operations["ai_registry_get_model"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/ai-task": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Get Tasks List
         * @description The tasks of the last seven days, the newest first, each with its last request and answer.
         */
        readonly get: operations["ai_task_get_tasks_list"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/ai-task/estimate": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Estimate Task Cost
         * @description What a request would cost. It holds nothing, and what the price does not need may be missing.
         */
        readonly post: operations["ai_task_estimate_task_cost"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/ai-task/events": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Stream Task Events
         * @description Tells of each answer that is there, as an `ai_task_message` event. Only for a session, in the Authorization header. Nothing is repeated, and there is no Last-Event-ID: connect, wait for the comment `connected`, then read the state, and read again after each event. Every 15 seconds comes a comment, and the session is checked: once it is over, an `auth_error` event (token_expired or token_revoked) comes and the stream ends.
         */
        readonly get: operations["ai_task_events"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/ai-task/generate": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Generate Task
         * @description Starts to make something. The answer has the request and a message that is IN_PROGRESS until the result is there.
         */
        readonly post: operations["ai_task_generate_task"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/ai-task/list": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Get Tasks List
         * @deprecated
         * @description Deprecated: use `GET /ai-task`.
         */
        readonly get: operations["ai_task_get_tasks_list_legacy"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/ai-task/result/{task_message_uuid}": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly task_message_uuid: string;
            };
            readonly cookie?: never;
        };
        /**
         * Get Task Result
         * @description One message. Ask for that of the answer until it is SUCCESS or FAILED, or listen to the events.
         */
        readonly get: operations["ai_task_get_task_result"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/ai-task/{task_uuid}": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly task_uuid: string;
            };
            readonly cookie?: never;
        };
        /**
         * Get Task
         * @description A task with all of its messages.
         */
        readonly get: operations["ai_task_get_task"];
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
    readonly "/api/v1/currency-exchange-rate": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** Latest published USDMICRO to IRR exchange rate for transparent pricing */
        readonly get: operations["public_exchange_rate_latest"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/file-manager/files/presigned-urls": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Get File Presigned Urls
         * @description Addresses that need no credentials, and work for about a day. One file that is not there refuses all.
         */
        readonly post: operations["file_manager_get_file_presigned_urls"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/file-manager/files/{file_uuid}": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly file_uuid: string;
            };
            readonly cookie?: never;
        };
        readonly get?: never;
        /**
         * Replace File
         * @description Gives a file another content of the same type, of up to 100 MiB. 409 when another request changed it meanwhile, or when a generation that has not ended needs it.
         */
        readonly put: operations["file_manager_replace_file"];
        readonly post?: never;
        /**
         * Delete File
         * @description Deletes a file, unless a generation that has not ended needs it.
         */
        readonly delete: operations["file_manager_delete_file"];
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/file-manager/multipart/complete": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Complete Multipart Upload
         * @description Makes the file of its parts, after a look at the content. Send the same again after a 503, or when no answer came: it never makes a second file.
         */
        readonly post: operations["file_manager_complete_multipart_upload"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/file-manager/multipart/initiate": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Initiate Multipart Upload
         * @description Starts the upload of a file in parts. Send each to the address from presign-part, then call complete.
         */
        readonly post: operations["file_manager_initiate_multipart_upload"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/file-manager/multipart/presign-part": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Presign Multipart Part
         * @description Where to send one part of an upload that was started.
         */
        readonly post: operations["file_manager_presign_multipart_part"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/file-manager/simple-upload": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Simple Upload
         * @description Takes a file of up to 5 MiB in one request. Each request makes a new file. Send a larger one in parts.
         */
        readonly post: operations["file_manager_simple_upload"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/file-manager/user-files": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * List User Files
         * @description The files of the user, the newest first, without those that were sent only for a transcript.
         */
        readonly get: operations["file_manager_list_user_files"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/llm-gateway/keys/usage": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Key Usage
         * @description What each of your API keys spent today and this month. One that spent nothing is left out.
         */
        readonly get: operations["llm_gateway_key_usage"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/llm-gateway/models": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * List Models
         * @description The LLMs that are sold now, and what they cost. It needs no account.
         */
        readonly get: operations["llm_gateway_models"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/llm-gateway/refusals": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * List Refusals
         * @description How often your API keys were turned away and why, the latest first.
         */
        readonly get: operations["llm_gateway_refusals"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/llm-gateway/requests": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * List Requests
         * @description Your requests to LLMs, the latest first.
         */
        readonly get: operations["llm_gateway_requests"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/llm-gateway/usage/daily": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Daily Usage
         * @description What you sent and paid, by day, by model and by API key.
         */
        readonly get: operations["llm_gateway_usage_daily"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/payment-events": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Stream the changes of the payments of the user
         * @description Tells of each change of a payment, as a `payment_changed` event with the purchase and the attempt. Only for a session, in the Authorization header. Nothing is repeated, and there is no Last-Event-ID: connect, wait for the comment `connected`, then read the state, and read again after each event. Every 15 seconds comes a comment, and the session is checked: once it is over, an `auth_error` event (token_expired or token_revoked) comes and the stream ends.
         */
        readonly get: operations["payment_events"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/payment-executions/{execution_uuid}": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly execution_uuid: string;
            };
            readonly cookie?: never;
        };
        /** Get the requested payment attempt */
        readonly get: operations["payment_get_payment_execution"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/payment-intents": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** List authenticated user's payment intents */
        readonly get: operations["payment_list_payment_intents"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/payment-intents/{intent_uuid}": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly intent_uuid: string;
            };
            readonly cookie?: never;
        };
        /** Get payment intent status */
        readonly get: operations["payment_get_payment_intent"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/payment-intents/{intent_uuid}/details": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly intent_uuid: string;
            };
            readonly cookie?: never;
        };
        /** Get saved payment amounts */
        readonly get: operations["payment_get_payment_details"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/payment-intents/{intent_uuid}/executions": {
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
         * Retry payment execution
         * @description Starts another attempt after one that failed or expired, or answers 200 with the one that is still open.
         */
        readonly post: operations["payment_retry_payment"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/payment-return/{execution_uuid}": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly execution_uuid: string;
            };
            readonly cookie?: never;
        };
        /**
         * Handle gateway return callback
         * @description Asks what became of the payment, never makes one, and sends the browser to the web app.
         */
        readonly get: operations["payment_return"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/readiness": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Core readiness probe
         * @description Whether the database answers, with 503 when it does not. That the payment service is away is told, and fails nothing.
         */
        readonly get: operations["readiness"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/caption-presets": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * List Caption Presets
         * @description The presets to pick from: those of the admins and your own.
         */
        readonly get: operations["studio_list_caption_presets"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/caption-presets/mine": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Create Caption Preset
         * @description Saves a preset of your own, if the plan has room.
         */
        readonly post: operations["studio_create_caption_preset"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/caption-presets/mine/{preset_uuid}": {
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
         * @description Replaces one of your own presets, also when the plan now allows fewer.
         */
        readonly put: operations["studio_update_caption_preset"];
        readonly post?: never;
        /** Delete Caption Preset */
        readonly delete: operations["studio_delete_caption_preset"];
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/caption-presets/{preset_uuid}/copy": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly preset_uuid: string;
            };
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Copy Caption Preset
         * @description Saves a copy of a preset of the admins as your own. Later changes of the original do not reach it.
         */
        readonly post: operations["studio_copy_caption_preset"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/designs": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * List Designs
         * @description Your designs, the last changed first.
         */
        readonly get: operations["studio_list_designs"];
        readonly put?: never;
        /**
         * Create Design
         * @description Starts an empty design on a canvas of the given size.
         */
        readonly post: operations["studio_create_design"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/designs/{design_uuid}": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly design_uuid: string;
            };
            readonly cookie?: never;
        };
        /** Get Design */
        readonly get: operations["studio_get_design"];
        /**
         * Save Design
         * @description Replaces the document, from the revision that you read last. 409 when it was saved from there already.
         */
        readonly put: operations["studio_save_design"];
        readonly post?: never;
        /** Delete Design */
        readonly delete: operations["studio_delete_design"];
        readonly options?: never;
        readonly head?: never;
        /**
         * Rename Design
         * @description Changes the title. The revision stays, so an editor that is open can still save.
         */
        readonly patch: operations["studio_rename_design"];
        readonly trace?: never;
    };
    readonly "/api/v1/studio/dictionary": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Get Dictionary
         * @description Your own terms: how you want each written, and the ways it is heard. Every new transcript uses them.
         */
        readonly get: operations["studio_get_dictionary"];
        readonly put?: never;
        /**
         * Save Dictionary Term
         * @description Keeps a term. One that you have already with this spelling gets the new ways of hearing it.
         */
        readonly post: operations["studio_save_dictionary_term"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/dictionary/import": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Import Dictionary
         * @description Keeps many pairs at once. Those with the same spelling become one term.
         */
        readonly post: operations["studio_import_dictionary"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/dictionary/suggestions": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Suggest Dictionary Terms
         * @description Which of your changes are worth to be remembered as terms. Nothing is kept. Send the corrections, or the words before and after the change.
         */
        readonly post: operations["studio_suggest_dictionary_terms"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/dictionary/{entry_uuid}": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly entry_uuid: string;
            };
            readonly cookie?: never;
        };
        readonly get?: never;
        /**
         * Update Dictionary Term
         * @description Replaces the spelling of a term and the ways of hearing it.
         */
        readonly put: operations["studio_update_dictionary_term"];
        readonly post?: never;
        /**
         * Delete Dictionary Term
         * @description Forgets a term. Transcripts that are there already stay as they are.
         */
        readonly delete: operations["studio_delete_dictionary_term"];
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/settings": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Get Studio Settings
         * @description Your brand and preferences, the same on every device. They do not expire.
         */
        readonly get: operations["studio_get_studio_settings"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        /**
         * Save Studio Settings
         * @description Replaces the sections that are sent and keeps the others.
         */
        readonly patch: operations["studio_save_studio_settings"];
        readonly trace?: never;
    };
    readonly "/api/v1/studio/transcripts": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * List Transcripts
         * @description The transcripts of these files, without the words.
         */
        readonly get: operations["studio_list_transcripts"];
        readonly put?: never;
        /**
         * Request Transcript
         * @description Has the subtitles of a file made, or answers with those that the file has. In the app the plan pays; with an API key the wallet does, by the length of the file and only if it works.
         */
        readonly post: operations["studio_request_transcript"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/transcripts/quota": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Get Transcript Quota
         * @description How much of the plan is left for new transcripts. One that is there already costs nothing.
         */
        readonly get: operations["studio_get_transcript_quota"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/transcripts/{transcript_uuid}": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly transcript_uuid: string;
            };
            readonly cookie?: never;
        };
        /** Get Transcript */
        readonly get: operations["studio_get_transcript"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/transcripts/{transcript_uuid}/subtitles/{export_format}": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly transcript_uuid: string;
                readonly export_format: string;
            };
            readonly cookie?: never;
        };
        /**
         * Export Subtitles
         * @description The subtitles as a file, once the transcript is completed.
         */
        readonly get: operations["studio_export_subtitles"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/uploads": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Simple Upload
         * @description Takes a file of up to 5 MiB in one request. Each request makes a new file. Send a larger one in parts.
         */
        readonly post: operations["studio_uploads_simple_upload"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/uploads/multipart/complete": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Complete Multipart Upload
         * @description Makes the file of its parts, after a look at the content. Send the same again after a 503, or when no answer came: it never makes a second file.
         */
        readonly post: operations["studio_uploads_complete_multipart_upload"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/uploads/multipart/initiate": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Initiate Multipart Upload
         * @description Starts the upload of a file in parts. Send each to the address from presign-part, then call complete.
         */
        readonly post: operations["studio_uploads_initiate_multipart_upload"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/uploads/multipart/presign-part": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Presign Multipart Part
         * @description Where to send one part of an upload that was started.
         */
        readonly post: operations["studio_uploads_presign_multipart_part"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/words/highlights": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Highlight Words
         * @description Which words of a caption to draw in the key style, the same for every app: one or two in a sentence at most, never side by side, and a small share of all. These are numbers, brands and Latin terms, the terms of the user's dictionary and long words with a meaning. The emojis are at most one in a sentence. A suggested one comes first. The same words always give the same answer. Nothing is paid for.
         */
        readonly post: operations["studio_highlight_words"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/words/normalize": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Normalize Words
         * @description The words of a caption, cleaned the one way that every app keeps them: with Persian marks, none empty, in the order they start, long enough, and none over the next. To clean them again changes nothing. Nothing is kept.
         */
        readonly post: operations["studio_normalize_words"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/words/retime": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Retime Words
         * @description The time of the words of a caption after its text was edited, the same for every app. A word that the edit left alone keeps its time and marks. Words that were typed in the place of others share their time by the length of their letters. A word that was added takes the pause it lands in. Nothing is kept.
         */
        readonly post: operations["studio_retime_words"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/studio/words/subtitles": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Subtitle Files
         * @description The SRT and WebVTT files of the words of a caption, the same for every app. The words are cleaned first, and then cut by the rules of the first transcript: a pause, the end of a sentence, the length of a line and the longest time on the screen. Nothing is kept.
         */
        readonly post: operations["studio_subtitle_files"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/support/events": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Stream the news of the support chat of the user
         * @description Tells of each reply of the team, and of its photo once it is here, as a `support_changed` event with the message. Only for a session, in the Authorization header. Nothing is repeated, and there is no Last-Event-ID: connect, wait for the comment `connected`, then read the state, and read again after each event. Every 15 seconds comes a comment, and the session is checked: once it is over, an `auth_error` event (token_expired or token_revoked) comes and the stream ends.
         */
        readonly get: operations["support_events"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/support/messages": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** List the support chat of the user */
        readonly get: operations["support_messages"];
        readonly put?: never;
        /** Write to the support */
        readonly post: operations["support_send"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/support/messages/read": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /** Mark the replies as seen */
        readonly post: operations["support_read"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/support/unread": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** Count the replies that the user has not seen */
        readonly get: operations["support_unread"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/support/uploads": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Simple Upload
         * @description Takes a JPEG, PNG or WebP picture of up to 10 MiB in one request.
         */
        readonly post: operations["support_uploads_simple_upload"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/user/edit-info": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        /**
         * Edit User Info
         * @deprecated
         * @description Deprecated: use `PATCH /user/me`.
         */
        readonly patch: operations["user_edit_info_legacy"];
        readonly trace?: never;
    };
    readonly "/api/v1/user/get-info": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Get Info
         * @deprecated
         * @description Deprecated: use `GET /user/me`.
         */
        readonly get: operations["user_get_info_legacy"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/user/me": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** Get Info */
        readonly get: operations["user_get_info"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        /** Edit User Info */
        readonly patch: operations["user_edit_user_info"];
        readonly trace?: never;
    };
    readonly "/api/v1/user/subscription/active": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Get Active Subscription
         * @description What the user bought of a kind, or else its default plan.
         */
        readonly get: operations["user_get_active_subscription"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/user/subscription/plans": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Get Subscription Plans
         * @description The plans of a kind that are sold, the newest first.
         */
        readonly get: operations["user_get_subscription_plans"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/user/subscription/purchase": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Purchase Subscription
         * @description Starts a payment. The user has the plan once the fulfillment status is `SUCCEEDED`.
         */
        readonly post: operations["user_purchase_subscription"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/wallet": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** Get Current User Wallet */
        readonly get: operations["wallet_get_current_user_wallet"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/wallet/charge": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Charge Wallet
         * @description Starts a payment. The money is in the wallet once the fulfillment status is `SUCCEEDED`.
         */
        readonly post: operations["wallet_charge_wallet"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/wallet/topup-policy": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** Get the wallet charge range and tiers */
        readonly get: operations["wallet_get_topup_policy"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/wallet/topup-quote": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** Quote the discount of a wallet charge */
        readonly get: operations["wallet_get_topup_quote"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/wallet/transactions": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** Get Wallet Transactions */
        readonly get: operations["wallet_get_wallet_transactions"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/wallet/wallet": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Get Current User Wallet
         * @deprecated
         * @description Deprecated: use `GET /wallet`.
         */
        readonly get: operations["wallet_get_current_user_wallet_legacy"];
        readonly put?: never;
        readonly post?: never;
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
        readonly Animator: {
            /** @enum {string} */
            readonly after: "revert" | "keep";
            /** Format: double */
            readonly delayMs: number;
            /** Format: double */
            readonly durationMs: number;
            /** @enum {string} */
            readonly ease: "linear" | "power2.out" | "power3.out" | "power2.inOut" | "back.out" | "bounce.out" | "elastic.out" | "expo.out" | "sine.inOut";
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
        readonly ChangeBody: {
            /** @example info@PERPIXai.com */
            readonly email?: string | null;
            /** @example Joan hanson */
            readonly name?: string | null;
            /**
             * @example {
             *       "web_app": {
             *         "theme": "system"
             *       }
             *     }
             */
            readonly user_setting?: {
                readonly [key: string]: unknown;
            } | null;
        };
        readonly ChargeInputBody: {
            /**
             * @description Micro-dollars, as a number or a text; from 100 to 9223372036854775807
             * @example 1000000
             */
            readonly amount_usdmicro: number | string;
        };
        readonly CleanRequest: {
            /**
             * Format: int64
             * @description The shortest that a word may be shown
             * @default 50
             */
            readonly min_word_ms: number;
            /** @description The words of the caption, in any order. What is wrong with their time is repaired */
            readonly words: readonly components["schemas"]["WordBody"][];
        };
        readonly CopyRequest: {
            /** @description That of the original when it is left out */
            readonly name?: string | null;
        };
        readonly CsrfAnswerBody: {
            readonly csrf_token: string;
        };
        readonly Decoration: {
            readonly color: string;
            /**
             * Format: int32
             * @description How many stars a sparkle throws
             */
            readonly count: number;
            /** @enum {string} */
            readonly kind: "pill" | "underline" | "marker" | "wipe" | "frame" | "strike" | "squiggle" | "circle" | "sparkle" | "shine" | "progress";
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
        readonly DesignBody: {
            /** Format: date-time */
            readonly created_at: string;
            /** @description What is on the canvas, in the app's own format */
            readonly document: {
                readonly [key: string]: unknown;
            };
            /**
             * Format: date-time
             * @description When the design ends and is removed: 30 days after its last change
             */
            readonly expire_at: string;
            /** Format: int32 */
            readonly height: number;
            /** Format: int32 */
            readonly revision: number;
            /** Format: int32 */
            readonly schema_version: number;
            readonly title: string;
            /** Format: date-time */
            readonly updated_at: string;
            /** Format: uuid */
            readonly uuid: string;
            /** Format: int32 */
            readonly width: number;
        };
        readonly DesignSummary: {
            /** Format: date-time */
            readonly created_at: string;
            /**
             * Format: date-time
             * @description When the design ends and is removed: 30 days after its last change
             */
            readonly expire_at: string;
            /** Format: int32 */
            readonly height: number;
            readonly title: string;
            /** Format: date-time */
            readonly updated_at: string;
            /** Format: uuid */
            readonly uuid: string;
            /** Format: int32 */
            readonly width: number;
        };
        readonly DesignsAnswerBody: {
            readonly has_next: boolean;
            /** @description The last changed first, without documents */
            readonly items: readonly components["schemas"]["DesignSummary"][];
        };
        readonly DetailsAnswerBody: {
            readonly base_amount: string;
            readonly base_amount_usdmicro: string;
            /** @enum {string} */
            readonly currency: "IRR";
            /** Format: uuid */
            readonly id: string;
            readonly tax_amount: string;
            readonly tax_amount_usdmicro: string;
            readonly total_amount: string;
            readonly total_amount_usdmicro: string;
        };
        readonly EditedWord: {
            /** @description An emoji over the word: up to 16 characters */
            readonly emoji?: string | null;
            /** @description Marked as a key word */
            readonly emphasis?: boolean | null;
            /**
             * Format: int64
             * @description Where the word ends, not before it starts
             */
            readonly end_ms: number;
            /** @description The role that it is drawn in: up to 64 characters */
            readonly role?: string | null;
            /**
             * Format: int64
             * @description Where the word starts, in milliseconds
             */
            readonly start_ms: number;
            /** @description 1 to 64 characters, without the spaces around it */
            readonly text: string;
        };
        readonly Emoji: {
            readonly enabled: boolean;
            /** Format: double */
            readonly size: number;
        };
        readonly EmojiBody: {
            readonly emoji: string;
            /**
             * Format: int64
             * @description The place of the word in words
             */
            readonly index: number;
        };
        readonly EstimateAnswerBody: {
            /**
             * Format: int64
             * @description In micro-dollars
             */
            readonly estimated_cost_usdmicro: number;
            /**
             * Format: int64
             * @description What the wallet must have free. It is held until the end, and is the most that is charged
             */
            readonly reserved_cost_usdmicro: number;
        };
        readonly EstimateTask: {
            /** @description The settings that the price depends on */
            readonly ai_model_config?: {
                readonly [key: string]: unknown;
            };
            /**
             * Format: uuid
             * @description The model of the catalog
             */
            readonly ai_model_uuid: string;
            /**
             * @description What it makes
             * @enum {string}
             */
            readonly task_type: "TEXT" | "IMAGE" | "AUDIO" | "VIDEO";
        };
        readonly FileBody: {
            readonly content_type: string;
            /** Format: date-time */
            readonly created_at: string;
            /** Format: date-time */
            readonly expire_at: string;
            readonly file_name: string;
            /** Format: int64 */
            readonly file_size: number;
            readonly is_public: boolean;
            /** @description What was found in the file; null for one from before it was looked at */
            readonly media_metadata: {
                readonly duration_seconds: number | null;
                /** @description Null for an image, and when it is not known */
                readonly has_audio: boolean | null;
                readonly height: number | null;
                /** @enum {string} */
                readonly kind: "image" | "video" | "audio";
                readonly width: number | null;
            } | null;
            readonly meta: {
                readonly [key: string]: unknown;
            };
            /** Format: date-time */
            readonly updated_at: string;
            /** Format: uuid */
            readonly uuid: string;
        };
        readonly Fill: {
            readonly color: string;
            readonly gradient: components["schemas"]["Gradient"];
            /** @description The words take these in turn, when they have none of their own */
            readonly palette: readonly string[];
        };
        readonly FinishBody: {
            /** @description Not read: the type is that from the start */
            readonly content_type: string;
            /** @description Not read: the name is that from the start */
            readonly file_name: string;
            /**
             * Format: int64
             * @description Not read: the size is that of the parts
             */
            readonly file_size: number;
            /** Format: uuid */
            readonly file_uuid: string;
            readonly meta?: {
                readonly [key: string]: unknown;
            };
            readonly object_name: string;
            readonly parts: readonly components["schemas"]["PartOfFile"][];
            readonly upload_id: string;
        };
        readonly Font: {
            readonly family: string;
            readonly italic: boolean;
            /** Format: double */
            readonly size: number;
            /** Format: int32 */
            readonly weight: number;
        };
        readonly GenerateTask: {
            /** @description The settings that the form of the model has, as the prompt */
            readonly ai_model_config: {
                readonly [key: string]: unknown;
            };
            /**
             * Format: uuid
             * @description The model of the catalog
             */
            readonly ai_model_uuid: string;
            /**
             * @description What it makes
             * @enum {string}
             */
            readonly task_type: "TEXT" | "IMAGE" | "AUDIO" | "VIDEO";
            /**
             * Format: uuid
             * @description The task that this goes on with. Without it a new one starts
             */
            readonly task_uuid?: string | null;
        };
        readonly Gradient: {
            readonly enabled: boolean;
            readonly from: string;
            readonly to: string;
        };
        readonly HighlightsAnswerBody: {
            /** @description The words that get an emoji, in order */
            readonly emojis: readonly components["schemas"]["EmojiBody"][];
            /** @description The places of the key words in words, in order */
            readonly key_indices: readonly number[];
        };
        readonly HighlightsRequest: {
            /**
             * @description How many words may be key words
             * @default medium
             * @enum {string}
             */
            readonly density: "low" | "medium" | "high";
            /**
             * @description Whether to choose emojis too
             * @default true
             */
            readonly emojis: boolean;
            /**
             * Format: int64
             * @description A pause this long ends a sentence without a mark
             * @default 700
             */
            readonly pause_ms: number;
            /** @description The words of the caption, in the order they were spoken */
            readonly words: readonly components["schemas"]["SpokenBody"][];
        };
        readonly ImportRequest: {
            readonly pairs: readonly components["schemas"]["PairRequest"][];
        };
        readonly ItemBody: {
            /** Format: date-time */
            readonly created_at: string;
            readonly payment: components["schemas"]["PaymentBody"];
            readonly target_type: string;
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
        readonly LLMDay: {
            /** Format: int64 */
            readonly charged_usdmicro: number;
            readonly date: string;
            /** Format: int64 */
            readonly released: number;
            /** Format: int64 */
            readonly requests: number;
            /** Format: int64 */
            readonly settled: number;
        };
        readonly LLMKeySpending: {
            /**
             * Format: int64
             * @description Since the first of the Persian month
             */
            readonly month_usdmicro: number;
            /**
             * Format: int64
             * @description Since midnight in Tehran
             */
            readonly today_usdmicro: number;
            /** Format: uuid */
            readonly token_uuid: string;
        };
        readonly LLMKeyUsage: {
            /** Format: int64 */
            readonly charged_usdmicro: number;
            /** Format: int64 */
            readonly requests: number;
            /**
             * Format: uuid
             * @description null for a key that was deleted since
             */
            readonly token_uuid: string | null;
        };
        readonly LLMModel: {
            /** @description What a million tokens cost, in micro-dollars */
            readonly customer_pricing: components["schemas"]["Rates"];
            readonly display_name: string | null;
            readonly failover_available: boolean;
            /** @description What they may cost when another provider must answer; null if that is not more */
            readonly failover_pricing: components["schemas"]["Rates"] | null;
            readonly name: string;
            /** @description What they cost at the owner of the model */
            readonly official_pricing: components["schemas"]["Rates"] | null;
            readonly protocols: readonly ("openai_chat" | "openai_responses" | "anthropic_messages")[];
            /** @description What a program sends as the model */
            readonly public_id: string;
            readonly supports_prompt_cache: boolean;
        };
        readonly LLMModelUsage: {
            /** Format: int64 */
            readonly charged_usdmicro: number;
            readonly model_name: string;
            /** Format: int64 */
            readonly requests: number;
        };
        readonly LLMRefusal: {
            /** Format: int64 */
            readonly count: number;
            /** Format: date-time */
            readonly last_at: string;
            /** @description As the program sent it, so it may be no model at all */
            readonly last_model_name: string | null;
            /** @enum {string} */
            readonly reason: "insufficient_balance" | "key_limit" | "daily_limit" | "monthly_limit" | "rate_limit" | "model_not_found" | "unsupported_request" | "unavailable";
            /** Format: uuid */
            readonly token_uuid: string;
        };
        readonly LLMRequest: {
            /** Format: int64 */
            readonly cache_creation_tokens: number | null;
            /** Format: int64 */
            readonly cache_read_tokens: number | null;
            /** Format: int64 */
            readonly cost_usdmicro: number | null;
            /** Format: date-time */
            readonly created_at: string;
            /** Format: uuid */
            readonly generation_uuid: string;
            /** Format: int64 */
            readonly input_tokens: number | null;
            readonly model_name: string;
            /** Format: int64 */
            readonly output_tokens: number | null;
            readonly release_reason: string | null;
            /**
             * Format: int64
             * @description Never more than was held
             */
            readonly settled_amount_usdmicro: number | null;
            /** @enum {string} */
            readonly status: "RESERVED" | "SETTLED" | "RELEASED";
            /**
             * Format: uuid
             * @description null without an API key, or for one that was deleted since
             */
            readonly token_uuid: string | null;
        };
        readonly LLMRequests: {
            readonly has_next: boolean;
            readonly items: readonly components["schemas"]["LLMRequest"][];
        };
        readonly LLMTier: {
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
        readonly LLMUsage: {
            readonly by_key: readonly components["schemas"]["LLMKeyUsage"][];
            readonly by_model: readonly components["schemas"]["LLMModelUsage"][];
            /** @description Days without a request are left out */
            readonly daily: readonly components["schemas"]["LLMDay"][];
            /** Format: int64 */
            readonly days: number;
            /** Format: int64 */
            readonly total_charged_usdmicro: number;
            /** Format: int64 */
            readonly total_released: number;
            /** Format: int64 */
            readonly total_requests: number;
            /** Format: int64 */
            readonly total_settled: number;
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
        readonly LinksAnswerBody: {
            readonly files: readonly components["schemas"]["LinksBody"][];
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
            /** @description A small picture of it, once made */
            readonly thumbnail_url: string | null;
        };
        readonly LinksInputBody: {
            readonly file_uuids: readonly string[];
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
        readonly ListAnswerBody1: {
            readonly has_next: boolean;
            readonly items: readonly components["schemas"]["ItemBody"][];
        };
        readonly ListAnswerBody2: {
            readonly files: readonly components["schemas"]["FileBody"][];
            readonly has_next: boolean;
        };
        readonly ListAnswerBody3: {
            readonly has_next: boolean;
            readonly items: readonly components["schemas"]["Task"][];
        };
        readonly LoginRequest: {
            /** Format: password */
            readonly password: string;
            /** @example +989123456789 */
            readonly phone_number: string;
        };
        readonly MessageListAnswerBody: {
            /** @description Whether users may write */
            readonly enabled: boolean;
            /** @description Whether there are older ones */
            readonly has_next: boolean;
            /** @description The newest first */
            readonly items: readonly components["schemas"]["SupportMessageBody"][];
        };
        readonly ModeBody: {
            /** @description JSON Schema of its settings; null when nobody serves it */
            readonly config_schema: {
                readonly [key: string]: unknown;
            } | null;
            /**
             * Format: uuid
             * @description Who serves it now
             */
            readonly provider_uuid: string | null;
            /** @description What the app sends to choose it, when the model declares one */
            readonly value: string | null;
        };
        readonly ModelSummary: {
            /** @description What a million tokens of an LLM cost here, in micro-dollars */
            readonly customer_pricing: components["schemas"]["TokenRates"] | null;
            readonly description: string | null;
            readonly display_name: string | null;
            readonly icon_url: string | null;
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
            /** @description Who made the model */
            readonly model_owner: string;
            readonly name: string;
            /** @description What they cost at the owner of the model */
            readonly official_pricing: components["schemas"]["TokenRates"] | null;
            readonly supported_inputs: readonly ("TEXT" | "IMAGE" | "AUDIO" | "VIDEO")[];
            readonly supported_outputs: readonly ("TEXT" | "IMAGE" | "AUDIO" | "VIDEO")[];
            readonly tags: readonly string[];
            /** Format: uuid */
            readonly uuid: string;
        };
        readonly NewDesign: {
            /**
             * Format: int32
             * @description Of the canvas, in pixels
             */
            readonly height: number;
            /** @description 1 to 120 characters, without the spaces around it */
            readonly title: string;
            /**
             * Format: int32
             * @description Of the canvas, in pixels
             */
            readonly width: number;
        };
        readonly NewTitle: {
            /** @description 1 to 120 characters, without the spaces around it */
            readonly title: string;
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
            readonly scopes: readonly ("ai_registry:read" | "ai_task:read" | "ai_task:write" | "file_manager:read" | "file_manager:write" | "llm_gateway:write" | "studio:read" | "studio:write")[];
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
            readonly scopes: readonly ("ai_registry:read" | "ai_task:read" | "ai_task:write" | "file_manager:read" | "file_manager:write" | "llm_gateway:write" | "studio:read" | "studio:write")[];
            /**
             * Format: int64
             * @description What the key may spend in all on the LLM gateway, in micro-dollars
             */
            readonly spend_limit_usdmicro?: number | null;
        };
        readonly NextTierBody: {
            readonly discount_irr: number | null;
            /** Format: int64 */
            readonly from_amount_usdmicro: number;
        };
        readonly OfferedModelAnswerBody: {
            /** @description How the app shows the settings */
            readonly canonical_ui_schema: {
                readonly [key: string]: unknown;
            };
            /** @description What a million tokens of an LLM cost here, in micro-dollars */
            readonly customer_pricing: components["schemas"]["TokenRates"] | null;
            readonly description: string | null;
            readonly display_name: string | null;
            readonly icon_url: string | null;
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
            /** @description Who made the model */
            readonly model_owner: string;
            /** @description The modes by name, each with the settings it takes */
            readonly modes: {
                readonly [key: string]: components["schemas"]["ModeBody"];
            };
            readonly name: string;
            /** @description What they cost at the owner of the model */
            readonly official_pricing: components["schemas"]["TokenRates"] | null;
            readonly supported_inputs: readonly ("TEXT" | "IMAGE" | "AUDIO" | "VIDEO")[];
            readonly supported_outputs: readonly ("TEXT" | "IMAGE" | "AUDIO" | "VIDEO")[];
            readonly tags: readonly string[];
            /** Format: uuid */
            readonly uuid: string;
        };
        readonly PairRequest: {
            /** @description What was written for the speech: 1 to 64 characters */
            readonly heard: string;
            /** @description What you want it to be: 1 to 64 characters */
            readonly preferred: string;
        };
        readonly PartAnswerBody: {
            /** Format: date-time */
            readonly expire_at: string;
            /** Format: int32 */
            readonly part_number: number;
            /** @description PUT the part here */
            readonly presigned_url: string;
        };
        readonly PartInputBody: {
            readonly object_name: string;
            /** Format: int32 */
            readonly part_number: number;
            readonly upload_id: string;
        };
        readonly PartOfFile: {
            /** @description The header of the answer to the part */
            readonly etag: string;
            /** Format: int32 */
            readonly part_number: number;
        };
        readonly PasswordInputBody: {
            /** Format: password */
            readonly current_password: string;
            /** Format: password */
            readonly new_password: string;
        };
        readonly PaymentBody: {
            /** @description In rials, with the tax */
            readonly amount: string;
            /** @enum {string} */
            readonly currency: "IRR";
            /**
             * Format: uuid
             * @description The attempt to pay it
             */
            readonly execution_uuid: string;
            /** @enum {string} */
            readonly financial_status: "PENDING" | "SUCCEEDED" | "CLOSED";
            /** @enum {string} */
            readonly fulfillment_status: "NOT_READY" | "PENDING" | "SUCCEEDED" | "NEEDS_REVIEW";
            /**
             * Format: uuid
             * @description The purchase
             */
            readonly id: string;
            /** @description Where the user pays, while they can */
            readonly payment_url: string | null;
            readonly requires_review: boolean;
            /**
             * @description That of the attempt
             * @enum {string}
             */
            readonly status: "PENDING" | "SUCCEEDED" | "FAILED" | "EXPIRED";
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
        readonly PolicyAnswerBody: {
            /** Format: int64 */
            readonly max_amount_usdmicro: number;
            /** Format: int64 */
            readonly min_amount_usdmicro: number;
            readonly tiers: readonly components["schemas"]["TierBody"][];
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
        readonly PresetRequest: {
            readonly config: components["schemas"]["Template"];
            /** @description 1 to 64 characters, without the spaces around it */
            readonly name: string;
            /**
             * Format: int32
             * @description The version of the format of config
             * @default 1
             * @enum {integer}
             */
            readonly schema_version: 1;
        };
        readonly PresetsAnswerBody: {
            /** @description Those that you saved, the oldest first */
            readonly mine: readonly components["schemas"]["PresetBody"][];
            /**
             * Format: int64
             * @description How many you may keep; null when the plan sets no limit
             */
            readonly mine_limit: number | null;
            /** @description Those of the admins, in order */
            readonly system: readonly components["schemas"]["PresetBody"][];
        };
        readonly ProfileBody: {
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
            readonly user_setting: {
                readonly [key: string]: unknown;
            };
        };
        readonly PublicAnswerBody: {
            /** Format: date-time */
            readonly date: string;
            /** @enum {string} */
            readonly from_currency: "USD" | "IRR" | "USDMICRO";
            /** Format: int64 */
            readonly irr_per_usd: number;
            /** @enum {string} */
            readonly to_currency: "USD" | "IRR" | "USDMICRO";
            /**
             * @description Rials for one micro-dollar, a decimal number
             * @example 1.23456789
             */
            readonly value: string;
        };
        readonly PurchaseInputBody: {
            /** Format: uuid */
            readonly plan_uuid: string;
        };
        readonly QuoteAnswerBody: {
            /** Format: int64 */
            readonly amount_usdmicro: number;
            /** @description With tax, without the discount */
            readonly base_price_irr: number | null;
            /** @description The prices are null while no exchange rate is known */
            readonly discount_irr: number | null;
            readonly next_tier: components["schemas"]["NextTierBody"];
            /** @description With tax and the discount */
            readonly payable_irr: number | null;
        };
        readonly Rates: {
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
            readonly long_context: components["schemas"]["LLMTier"] | null;
            /**
             * Format: int64
             * @description From how many tokens of input the other prices hold
             */
            readonly long_context_above: number | null;
            /** Format: int64 */
            readonly output: number;
        };
        readonly ReadinessBody: {
            /** @enum {string} */
            readonly database: "healthy" | "unhealthy";
            /**
             * @description Left out when the database does not answer
             * @enum {string}
             */
            readonly payment?: "healthy" | "degraded";
            /** @enum {string} */
            readonly status: "healthy" | "unhealthy";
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
        readonly ResetInputBody: {
            /** Format: uuid */
            readonly challenge_id: string;
            /** Format: password */
            readonly new_password: string;
            /** @example 123456 */
            readonly otp_code: string;
        };
        readonly RetimeRequest: {
            /**
             * Format: int64
             * @description Where the word after these starts
             */
            readonly after_ms?: number | null;
            /**
             * Format: int64
             * @description Where the word before these ends
             */
            readonly before_ms?: number | null;
            /**
             * Format: int64
             * @description The shortest that a word may be shown
             * @default 50
             */
            readonly min_word_ms: number;
            /** @description What they say after the edit: 1 to 2000 characters */
            readonly text: string;
            /** @description The words that are edited, in order. None ends before it starts */
            readonly words: readonly components["schemas"]["EditedWord"][];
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
        readonly SavedDesign: {
            /** @description What is on the canvas, in the app's own format: up to 8 MiB */
            readonly document: {
                readonly [key: string]: unknown;
            };
            /**
             * Format: int32
             * @description The one that this was made from. 409 when it is not the last one
             */
            readonly revision: number;
            /**
             * Format: int32
             * @description The version of the app's format
             * @default 1
             */
            readonly schema_version: number;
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
        readonly SendInputBody: {
            /**
             * Format: uuid
             * @description The same when the message is sent again
             */
            readonly client_key: string;
            /**
             * Format: uuid
             * @description A photo of the support uploads
             */
            readonly file_uuid?: string | null;
            /** @description What to say, or what to say under the photo */
            readonly text?: string;
        };
        readonly SettingsAnswerBody: {
            readonly brand: {
                readonly [key: string]: unknown;
            } | null;
            readonly preferences: {
                readonly [key: string]: unknown;
            };
        };
        readonly SettingsBody: {
            readonly studio: components["schemas"]["StudioBody"];
        };
        readonly SettingsChange: {
            /** @description null takes it away. Up to 512 KiB */
            readonly brand?: {
                readonly [key: string]: unknown;
            } | null;
            /** @description Not null. Up to 512 KiB */
            readonly preferences?: {
                readonly [key: string]: unknown;
            } | null;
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
        readonly SoldAnswerBody: {
            readonly items: readonly components["schemas"]["PlanBody"][];
            /** Format: int64 */
            readonly total_count: number;
        };
        readonly SpokenBody: {
            /**
             * Format: int64
             * @description Where the word ends, not before it starts
             */
            readonly end_ms: number;
            /**
             * Format: int64
             * @description Where the word starts, in milliseconds
             */
            readonly start_ms: number;
            /** @description The emoji of the word in its transcript, while its text is the same: up to 16 characters */
            readonly suggested_emoji?: string | null;
            /** @description 1 to 64 characters, without the spaces around it */
            readonly text: string;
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
        readonly StartAnswerBody1: {
            /**
             * Format: int64
             * @description How many bytes each part has, but for the last
             */
            readonly chunk_size: number;
            /** @description Send it back as it is */
            readonly object_name: string;
            /** Format: int64 */
            readonly parts_count: number;
            readonly upload_id: string;
            /** Format: uuid */
            readonly uuid: string;
        };
        readonly StartBody: {
            readonly content_type: string;
            readonly file_name: string;
            /** Format: int64 */
            readonly file_size: number;
            readonly meta?: {
                readonly [key: string]: unknown;
            };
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
        readonly SubtitlesBody: {
            /** @description A standard SRT file */
            readonly srt: string;
            /** @description The words as plain text */
            readonly text: string;
            /** @description A WebVTT file with the time of every word, for players that highlight along */
            readonly vtt: string;
        };
        readonly SubtitlesRequest: {
            /**
             * Format: int64
             * @description The longest that a line may be
             * @default 42
             */
            readonly max_chars_per_line: number;
            /**
             * Format: double
             * @description The longest that one subtitle stays
             * @default 7
             */
            readonly max_cue_seconds: number;
            /**
             * Format: int64
             * @description The most lines of one subtitle
             * @default 2
             */
            readonly max_lines: number;
            /**
             * Format: int64
             * @description The shortest that a word may be shown
             * @default 50
             */
            readonly min_word_ms: number;
            /** @description The words of the caption, in any order. What is wrong with their time is repaired */
            readonly words: readonly components["schemas"]["WordBody"][];
        };
        readonly SuggestRequest: {
            /** @description The words after the change */
            readonly after_words?: readonly string[] | null;
            /** @description Instead of corrections: the words before the change, with after_words */
            readonly before_words?: readonly string[] | null;
            /** @description What you changed */
            readonly corrections?: readonly components["schemas"]["PairRequest"][] | null;
        };
        readonly SuggestionBody: {
            readonly heard: string;
            readonly preferred: string;
        };
        readonly SuggestionsAnswerBody: {
            /** @description Corrections that are worth to be remembered */
            readonly suggestions: readonly components["schemas"]["SuggestionBody"][];
        };
        readonly SupportMessageBody: {
            /** Format: uuid */
            readonly client_key: string | null;
            /** Format: date-time */
            readonly created_at: string;
            /**
             * Format: uuid
             * @description The photo, which expires
             */
            readonly file_uuid: string | null;
            /** @enum {string|null} */
            readonly photo_status: "pending" | "ready" | "failed" | null;
            /** @enum {string} */
            readonly sender: "user" | "team";
            readonly text: string;
            /** Format: uuid */
            readonly uuid: string;
        };
        readonly Task: {
            /** Format: date-time */
            readonly created_at: string;
            /** @description The oldest first */
            readonly messages: readonly components["schemas"]["TaskMessage"][];
            /** @enum {string} */
            readonly task_type: "TEXT" | "IMAGE" | "AUDIO" | "VIDEO";
            /** Format: date-time */
            readonly updated_at: string;
            /** Format: uuid */
            readonly uuid: string;
        };
        readonly TaskError: {
            /**
             * @description What to offer the user
             * @enum {string}
             */
            readonly action: "MODIFY_INPUT" | "RETRY_LATER" | "RETRY_NOW" | "CONTACT_SUPPORT";
            /** @description For the user, in Persian */
            readonly message: string;
            /** @description Names the text for a translation */
            readonly message_key: string | null;
            /** @enum {string} */
            readonly reason: "CONTENT_POLICY" | "INVALID_INPUT" | "RATE_LIMITED" | "PROVIDER_UNAVAILABLE" | "PROVIDER_TIMEOUT" | "PROVIDER_OUT_OF_CREDIT" | "PROVIDER_AUTH_FAILED" | "PLATFORM_CONFIGURATION" | "PROVIDER_FAILED" | "INTERNAL" | "OPERATOR";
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
            readonly role: "SYSTEM" | "USER" | "ASSISTANT" | "TOOL" | "FUNCTION" | "INLINE";
            /** @enum {string|null} */
            readonly task_status: "PENDING" | "IN_PROGRESS" | "SUCCESS" | "FAILED" | null;
            /** @description Nothing is made now: support will finish it or let it fail, and nothing is charged before. The status changes then */
            readonly under_review: boolean;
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
        readonly TermBody: {
            /** Format: date-time */
            readonly created_at: string;
            readonly preferred: string;
            /** Format: date-time */
            readonly updated_at: string;
            /** Format: uuid */
            readonly uuid: string;
            readonly variants: readonly string[];
        };
        readonly TermRequest: {
            /** @description How you want the term written: 1 to 64 characters */
            readonly preferred: string;
            /** @description The ways it is heard. Repeats and empty ones are left out */
            readonly variants?: readonly string[];
        };
        readonly TermsAnswerBody: {
            /**
             * Format: int64
             * @description How many terms you may keep
             */
            readonly limit: number;
            /** @description The newest first */
            readonly terms: readonly components["schemas"]["TermBody"][];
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
        readonly TimedBody: {
            readonly emoji: string | null;
            readonly emphasis: boolean | null;
            /** Format: int64 */
            readonly end_ms: number;
            readonly role: string | null;
            /** Format: int64 */
            readonly start_ms: number;
            readonly text: string;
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
            readonly scopes: readonly ("ai_registry:read" | "ai_task:read" | "ai_task:write" | "file_manager:read" | "file_manager:write" | "llm_gateway:write" | "studio:read" | "studio:write")[];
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
        readonly TranscriptQuota: {
            /**
             * Format: int64
             * @description How many new transcripts may be made in 24 hours
             */
            readonly daily_limit: number | null;
            /**
             * Format: int64
             * @description How long the files of 24 hours may be together
             */
            readonly daily_seconds_limit: number | null;
            /** Format: int64 */
            readonly daily_seconds_remaining: number | null;
            /**
             * Format: int64
             * @description How long a file may be
             */
            readonly max_duration_seconds: number | null;
            /**
             * Format: int64
             * @description How long the files of 30 days may be together
             */
            readonly monthly_seconds_limit: number | null;
            /** Format: int64 */
            readonly monthly_seconds_remaining: number | null;
            /** Format: int64 */
            readonly remaining: number | null;
            /**
             * Format: date-time
             * @description When the next one may be made, once none is left
             */
            readonly resets_at: string | null;
            /**
             * @description LOW when few are left, LAST for one, REACHED for none
             * @enum {string}
             */
            readonly status: "OK" | "LOW" | "LAST" | "REACHED";
            /**
             * Format: int64
             * @description Those of the last 24 hours. What failed does not count
             */
            readonly used_today: number;
        };
        readonly TranscriptRequest: {
            /**
             * Format: uuid
             * @description A video or a recording of yours
             */
            readonly file_uuid: string;
            /**
             * @description What is spoken. Without it that is found out
             * @enum {string|null}
             */
            readonly language?: "auto" | "en" | "fa" | null;
            /**
             * @description Whether English words and names are written in Latin letters
             * @default true
             */
            readonly latin_words: boolean;
            /**
             * Format: uuid
             * @description Makes the transcript anew, if this is the current one of the file and it is completed
             */
            readonly replace_transcript_uuid?: string | null;
            /**
             * @deprecated
             * @description Does nothing. Older apps send it
             * @default false
             */
            readonly smart_terms: boolean;
        };
        readonly TranscriptSummary: {
            /** Format: date-time */
            readonly created_at: string;
            /** Format: int32 */
            readonly duration_ms: number | null;
            /** Format: date-time */
            readonly expire_at: string;
            /** @description Why it failed */
            readonly failure_message: string | null;
            /** Format: uuid */
            readonly file_uuid: string;
            /** @description Whether it waits for support */
            readonly in_review: boolean;
            readonly language: string | null;
            /**
             * @description PROCESSING while it is being made: read it again soon
             * @enum {string}
             */
            readonly status: "PROCESSING" | "COMPLETED" | "FAILED";
            /** Format: uuid */
            readonly uuid: string;
        };
        readonly TranscriptWhole: {
            /** Format: date-time */
            readonly created_at: string;
            /** Format: int32 */
            readonly duration_ms: number | null;
            /** Format: date-time */
            readonly expire_at: string;
            /** @description Why it failed */
            readonly failure_message: string | null;
            /** Format: uuid */
            readonly file_uuid: string;
            /** @description Whether it waits for support */
            readonly in_review: boolean;
            readonly language: string | null;
            /**
             * @description PROCESSING while it is being made: read it again soon
             * @enum {string}
             */
            readonly status: "PROCESSING" | "COMPLETED" | "FAILED";
            readonly text: string;
            /** Format: uuid */
            readonly uuid: string;
            /** @description Empty until it is completed */
            readonly words: readonly components["schemas"]["TranscriptWord"][];
        };
        readonly TranscriptWord: {
            /** @description One that fits the word, to be sent back when you ask for highlights */
            readonly emoji: string | null;
            /** Format: int64 */
            readonly end_ms: number;
            readonly speaker: string | null;
            /**
             * Format: int64
             * @description In milliseconds from the start of the file
             */
            readonly start_ms: number;
            readonly text: string;
        };
        readonly TranscriptsAnswerBody: {
            /** @description One for each file that has any: the current one, or else the last that failed */
            readonly items: readonly components["schemas"]["TranscriptSummary"][];
        };
        readonly UnreadRepliesAnswerBody: {
            /**
             * Format: int64
             * @description The replies that the user has not seen
             */
            readonly count: number;
            /** @description Whether users may write */
            readonly enabled: boolean;
        };
        readonly WalletAnswerBody: {
            /** Format: int64 */
            readonly balance_usdmicro: number;
            /** Format: date-time */
            readonly created_at: string;
            readonly is_active: boolean;
            readonly name: string;
            /** Format: uuid */
            readonly owner_user_uuid: string;
            /** Format: date-time */
            readonly updated_at: string;
            /** Format: uuid */
            readonly wallet_uuid: string;
        };
        readonly WordBody: {
            /** @description An emoji over the word: up to 16 characters */
            readonly emoji?: string | null;
            /** @description Marked as a key word */
            readonly emphasis?: boolean | null;
            /**
             * Format: int64
             * @description Where the word ends
             */
            readonly end_ms: number;
            /** @description The role that it is drawn in: up to 64 characters */
            readonly role?: string | null;
            /**
             * Format: int64
             * @description Where the word starts, in milliseconds
             */
            readonly start_ms: number;
            /** @description Up to 64 characters, without the spaces around it */
            readonly text: string;
        };
        readonly WordsAnswerBody: {
            readonly words: readonly components["schemas"]["TimedBody"][];
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type SchemaAccessAnswerBody = components['schemas']['AccessAnswerBody'];
export type SchemaAnimator = components['schemas']['Animator'];
export type SchemaBase = components['schemas']['Base'];
export type SchemaBox = components['schemas']['Box'];
export type SchemaChallengeAnswerBody = components['schemas']['ChallengeAnswerBody'];
export type SchemaChangeBody = components['schemas']['ChangeBody'];
export type SchemaChargeInputBody = components['schemas']['ChargeInputBody'];
export type SchemaCleanRequest = components['schemas']['CleanRequest'];
export type SchemaCopyRequest = components['schemas']['CopyRequest'];
export type SchemaCsrfAnswerBody = components['schemas']['CsrfAnswerBody'];
export type SchemaDecoration = components['schemas']['Decoration'];
export type SchemaDecorationSelect = components['schemas']['DecorationSelect'];
export type SchemaDesignBody = components['schemas']['DesignBody'];
export type SchemaDesignSummary = components['schemas']['DesignSummary'];
export type SchemaDesignsAnswerBody = components['schemas']['DesignsAnswerBody'];
export type SchemaDetailsAnswerBody = components['schemas']['DetailsAnswerBody'];
export type SchemaEditedWord = components['schemas']['EditedWord'];
export type SchemaEmoji = components['schemas']['Emoji'];
export type SchemaEmojiBody = components['schemas']['EmojiBody'];
export type SchemaEstimateAnswerBody = components['schemas']['EstimateAnswerBody'];
export type SchemaEstimateTask = components['schemas']['EstimateTask'];
export type SchemaFileBody = components['schemas']['FileBody'];
export type SchemaFill = components['schemas']['Fill'];
export type SchemaFinishBody = components['schemas']['FinishBody'];
export type SchemaFont = components['schemas']['Font'];
export type SchemaGenerateTask = components['schemas']['GenerateTask'];
export type SchemaGradient = components['schemas']['Gradient'];
export type SchemaHighlightsAnswerBody = components['schemas']['HighlightsAnswerBody'];
export type SchemaHighlightsRequest = components['schemas']['HighlightsRequest'];
export type SchemaImportRequest = components['schemas']['ImportRequest'];
export type SchemaItemBody = components['schemas']['ItemBody'];
export type SchemaJitter = components['schemas']['Jitter'];
export type SchemaLlmDay = components['schemas']['LLMDay'];
export type SchemaLlmKeySpending = components['schemas']['LLMKeySpending'];
export type SchemaLlmKeyUsage = components['schemas']['LLMKeyUsage'];
export type SchemaLlmModel = components['schemas']['LLMModel'];
export type SchemaLlmModelUsage = components['schemas']['LLMModelUsage'];
export type SchemaLlmRefusal = components['schemas']['LLMRefusal'];
export type SchemaLlmRequest = components['schemas']['LLMRequest'];
export type SchemaLlmRequests = components['schemas']['LLMRequests'];
export type SchemaLlmTier = components['schemas']['LLMTier'];
export type SchemaLlmUsage = components['schemas']['LLMUsage'];
export type SchemaLayout = components['schemas']['Layout'];
export type SchemaLetter = components['schemas']['Letter'];
export type SchemaLinksAnswerBody = components['schemas']['LinksAnswerBody'];
export type SchemaLinksBody = components['schemas']['LinksBody'];
export type SchemaLinksInputBody = components['schemas']['LinksInputBody'];
export type SchemaListAnswerBody = components['schemas']['ListAnswerBody'];
export type SchemaListAnswerBody1 = components['schemas']['ListAnswerBody1'];
export type SchemaListAnswerBody2 = components['schemas']['ListAnswerBody2'];
export type SchemaListAnswerBody3 = components['schemas']['ListAnswerBody3'];
export type SchemaLoginRequest = components['schemas']['LoginRequest'];
export type SchemaMessageListAnswerBody = components['schemas']['MessageListAnswerBody'];
export type SchemaModeBody = components['schemas']['ModeBody'];
export type SchemaModelSummary = components['schemas']['ModelSummary'];
export type SchemaNewDesign = components['schemas']['NewDesign'];
export type SchemaNewTitle = components['schemas']['NewTitle'];
export type SchemaNewTokenBody = components['schemas']['NewTokenBody'];
export type SchemaNewTokenRequest = components['schemas']['NewTokenRequest'];
export type SchemaNextTierBody = components['schemas']['NextTierBody'];
export type SchemaOfferedModelAnswerBody = components['schemas']['OfferedModelAnswerBody'];
export type SchemaPairRequest = components['schemas']['PairRequest'];
export type SchemaPartAnswerBody = components['schemas']['PartAnswerBody'];
export type SchemaPartInputBody = components['schemas']['PartInputBody'];
export type SchemaPartOfFile = components['schemas']['PartOfFile'];
export type SchemaPasswordInputBody = components['schemas']['PasswordInputBody'];
export type SchemaPaymentBody = components['schemas']['PaymentBody'];
export type SchemaPhoneRequest = components['schemas']['PhoneRequest'];
export type SchemaPlanBody = components['schemas']['PlanBody'];
export type SchemaPlanRow = components['schemas']['PlanRow'];
export type SchemaPolicyAnswerBody = components['schemas']['PolicyAnswerBody'];
export type SchemaPresetBody = components['schemas']['PresetBody'];
export type SchemaPresetRequest = components['schemas']['PresetRequest'];
export type SchemaPresetsAnswerBody = components['schemas']['PresetsAnswerBody'];
export type SchemaProfileBody = components['schemas']['ProfileBody'];
export type SchemaPublicAnswerBody = components['schemas']['PublicAnswerBody'];
export type SchemaPurchaseInputBody = components['schemas']['PurchaseInputBody'];
export type SchemaQuoteAnswerBody = components['schemas']['QuoteAnswerBody'];
export type SchemaRates = components['schemas']['Rates'];
export type SchemaReadinessBody = components['schemas']['ReadinessBody'];
export type SchemaRefusal = components['schemas']['Refusal'];
export type SchemaRegisterInputBody = components['schemas']['RegisterInputBody'];
export type SchemaResetInputBody = components['schemas']['ResetInputBody'];
export type SchemaRetimeRequest = components['schemas']['RetimeRequest'];
export type SchemaRoleRule = components['schemas']['RoleRule'];
export type SchemaRoleStyle = components['schemas']['RoleStyle'];
export type SchemaSavedDesign = components['schemas']['SavedDesign'];
export type SchemaSelector = components['schemas']['Selector'];
export type SchemaSendInputBody = components['schemas']['SendInputBody'];
export type SchemaSettingsAnswerBody = components['schemas']['SettingsAnswerBody'];
export type SchemaSettingsBody = components['schemas']['SettingsBody'];
export type SchemaSettingsChange = components['schemas']['SettingsChange'];
export type SchemaShadow = components['schemas']['Shadow'];
export type SchemaSoldAnswerBody = components['schemas']['SoldAnswerBody'];
export type SchemaSpokenBody = components['schemas']['SpokenBody'];
export type SchemaStartAnswerBody = components['schemas']['StartAnswerBody'];
export type SchemaStartAnswerBody1 = components['schemas']['StartAnswerBody1'];
export type SchemaStartBody = components['schemas']['StartBody'];
export type SchemaStateStyle = components['schemas']['StateStyle'];
export type SchemaStates = components['schemas']['States'];
export type SchemaStroke = components['schemas']['Stroke'];
export type SchemaStudioBody = components['schemas']['StudioBody'];
export type SchemaSubscriptionBody = components['schemas']['SubscriptionBody'];
export type SchemaSubtitlesBody = components['schemas']['SubtitlesBody'];
export type SchemaSubtitlesRequest = components['schemas']['SubtitlesRequest'];
export type SchemaSuggestRequest = components['schemas']['SuggestRequest'];
export type SchemaSuggestionBody = components['schemas']['SuggestionBody'];
export type SchemaSuggestionsAnswerBody = components['schemas']['SuggestionsAnswerBody'];
export type SchemaSupportMessageBody = components['schemas']['SupportMessageBody'];
export type SchemaTask = components['schemas']['Task'];
export type SchemaTaskError = components['schemas']['TaskError'];
export type SchemaTaskMessage = components['schemas']['TaskMessage'];
export type SchemaTemplate = components['schemas']['Template'];
export type SchemaTermBody = components['schemas']['TermBody'];
export type SchemaTermRequest = components['schemas']['TermRequest'];
export type SchemaTermsAnswerBody = components['schemas']['TermsAnswerBody'];
export type SchemaTierBody = components['schemas']['TierBody'];
export type SchemaTimedBody = components['schemas']['TimedBody'];
export type SchemaTokenBody = components['schemas']['TokenBody'];
export type SchemaTokenChange = components['schemas']['TokenChange'];
export type SchemaTokenRates = components['schemas']['TokenRates'];
export type SchemaTokenTier = components['schemas']['TokenTier'];
export type SchemaTokensAnswerBody = components['schemas']['TokensAnswerBody'];
export type SchemaTransactionBody = components['schemas']['TransactionBody'];
export type SchemaTransactionsAnswerBody = components['schemas']['TransactionsAnswerBody'];
export type SchemaTranscriptQuota = components['schemas']['TranscriptQuota'];
export type SchemaTranscriptRequest = components['schemas']['TranscriptRequest'];
export type SchemaTranscriptSummary = components['schemas']['TranscriptSummary'];
export type SchemaTranscriptWhole = components['schemas']['TranscriptWhole'];
export type SchemaTranscriptWord = components['schemas']['TranscriptWord'];
export type SchemaTranscriptsAnswerBody = components['schemas']['TranscriptsAnswerBody'];
export type SchemaUnreadRepliesAnswerBody = components['schemas']['UnreadRepliesAnswerBody'];
export type SchemaWalletAnswerBody = components['schemas']['WalletAnswerBody'];
export type SchemaWordBody = components['schemas']['WordBody'];
export type SchemaWordsAnswerBody = components['schemas']['WordsAnswerBody'];
export type $defs = Record<string, never>;
export interface operations {
    readonly ai_registry_list_models: {
        readonly parameters: {
            readonly query?: {
                /** @description Only models that take one of them */
                readonly supported_inputs?: readonly ("TEXT" | "IMAGE" | "AUDIO" | "VIDEO")[] | null;
                /** @description Only models that make one of them */
                readonly supported_outputs?: readonly ("TEXT" | "IMAGE" | "AUDIO" | "VIDEO")[] | null;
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
                    readonly "application/json": readonly components["schemas"]["ModelSummary"][] | null;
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
    readonly ai_registry_get_model: {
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
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["OfferedModelAnswerBody"];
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
    readonly ai_task_get_tasks_list: {
        readonly parameters: {
            readonly query?: {
                readonly offset?: number;
                readonly limit?: number;
                /** @description Only tasks of this type */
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
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ListAnswerBody3"];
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
            /** @description Upgrade Required */
            readonly 426: {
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
    readonly ai_task_estimate_task_cost: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["EstimateTask"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["EstimateAnswerBody"];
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
            /** @description Upgrade Required */
            readonly 426: {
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
    readonly ai_task_events: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody?: never;
        readonly responses: {
            /** @description Server-sent events */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "text/event-stream": string;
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
    readonly ai_task_generate_task: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: {
                /** @description The same request with the same key gets the first answer again, for 24 hours */
                readonly "Idempotency-Key"?: string;
            };
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["GenerateTask"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["Task"];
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
    readonly ai_task_get_tasks_list_legacy: {
        readonly parameters: {
            readonly query?: {
                readonly offset?: number;
                readonly limit?: number;
                /** @description Only tasks of this type */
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
            /** @description Upgrade Required */
            readonly 426: {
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
    readonly ai_task_get_task_result: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly task_message_uuid: string;
            };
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
    readonly ai_task_get_task: {
        readonly parameters: {
            readonly query?: never;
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
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["Task"];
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
    readonly public_exchange_rate_latest: {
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
                    readonly "application/json": components["schemas"]["PublicAnswerBody"];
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
    readonly file_manager_get_file_presigned_urls: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["LinksInputBody"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["LinksAnswerBody"];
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
    readonly file_manager_replace_file: {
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
                readonly "multipart/form-data": {
                    /** Format: binary */
                    readonly file: File;
                };
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileBody"];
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
            /** @description Request Timeout */
            readonly 408: {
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
            /** @description Request Entity Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["Refusal"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
    readonly file_manager_delete_file: {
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
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileBody"];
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
    readonly file_manager_complete_multipart_upload: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["FinishBody"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileBody"];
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
            /** @description Request Entity Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["Refusal"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
    readonly file_manager_initiate_multipart_upload: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: {
                /** @description Read, but every request starts a new upload */
                readonly "Idempotency-Key"?: string;
            };
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["StartBody"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["StartAnswerBody1"];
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
            /** @description Request Entity Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["Refusal"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
    readonly file_manager_presign_multipart_part: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["PartInputBody"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["PartAnswerBody"];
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
    readonly file_manager_simple_upload: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "multipart/form-data": {
                    /** Format: binary */
                    readonly file: File;
                };
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileBody"];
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
            /** @description Request Timeout */
            readonly 408: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["Refusal"];
                };
            };
            /** @description Request Entity Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["Refusal"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
    readonly file_manager_list_user_files: {
        readonly parameters: {
            readonly query?: {
                /** @description Only files of these types */
                readonly content_types?: readonly string[] | null;
                readonly limit?: number;
                readonly offset?: number;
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
                    readonly "application/json": components["schemas"]["ListAnswerBody2"];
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
            /** @description Upgrade Required */
            readonly 426: {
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
    readonly llm_gateway_key_usage: {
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
                    readonly "application/json": readonly components["schemas"]["LLMKeySpending"][] | null;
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
    readonly llm_gateway_models: {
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
                    readonly "application/json": readonly components["schemas"]["LLMModel"][] | null;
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
    readonly llm_gateway_refusals: {
        readonly parameters: {
            readonly query?: {
                /** @description Today is one of them */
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
                    readonly "application/json": readonly components["schemas"]["LLMRefusal"][] | null;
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
    readonly llm_gateway_requests: {
        readonly parameters: {
            readonly query?: {
                readonly token_uuid?: string;
                readonly status?: "RESERVED" | "SETTLED" | "RELEASED";
                readonly generation_uuid?: string;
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
                    readonly "application/json": components["schemas"]["LLMRequests"];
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
    readonly llm_gateway_usage_daily: {
        readonly parameters: {
            readonly query?: {
                /** @description Today is one of them */
                readonly days?: number;
                readonly token_uuid?: string;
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
                    readonly "application/json": components["schemas"]["LLMUsage"];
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
    readonly payment_events: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody?: never;
        readonly responses: {
            /** @description Server-sent events */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "text/event-stream": string;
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
    readonly payment_get_payment_execution: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly execution_uuid: string;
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
                    readonly "application/json": components["schemas"]["PaymentBody"];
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
    readonly payment_list_payment_intents: {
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
                    readonly "application/json": components["schemas"]["ListAnswerBody1"];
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
    readonly payment_get_payment_intent: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly intent_uuid: string;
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
                    readonly "application/json": components["schemas"]["PaymentBody"];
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
    readonly payment_get_payment_details: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly intent_uuid: string;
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
                    readonly "application/json": components["schemas"]["DetailsAnswerBody"];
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
    readonly payment_retry_payment: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly intent_uuid: string;
            };
            readonly cookie?: never;
        };
        readonly requestBody?: never;
        readonly responses: {
            /** @description The attempt that is still open */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["PaymentBody"];
                };
            };
            /** @description Created */
            readonly 201: {
                headers: {
                    readonly "Cache-Control"?: string;
                    readonly Location?: string;
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["PaymentBody"];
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
    readonly payment_return: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly execution_uuid: string;
            };
            readonly cookie?: never;
        };
        readonly requestBody?: never;
        readonly responses: {
            /** @description See Other */
            readonly 303: {
                headers: {
                    readonly "Cache-Control"?: string;
                    readonly Location?: string;
                    readonly [name: string]: unknown;
                };
                content?: never;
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
    readonly readiness: {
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
                    readonly "application/json": components["schemas"]["ReadinessBody"];
                };
            };
            /** @description The database does not answer */
            readonly 503: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ReadinessBody"];
                };
            };
        };
    };
    readonly studio_list_caption_presets: {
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
                    readonly "application/json": components["schemas"]["PresetsAnswerBody"];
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
    readonly studio_create_caption_preset: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["PresetRequest"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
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
    readonly studio_update_caption_preset: {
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
                readonly "application/json": components["schemas"]["PresetRequest"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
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
    readonly studio_delete_caption_preset: {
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
    readonly studio_copy_caption_preset: {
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
                readonly "application/json": components["schemas"]["CopyRequest"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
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
    readonly studio_list_designs: {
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
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["DesignsAnswerBody"];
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
    readonly studio_create_design: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["NewDesign"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["DesignBody"];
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
    readonly studio_get_design: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly design_uuid: string;
            };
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
                    readonly "application/json": components["schemas"]["DesignBody"];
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
    readonly studio_save_design: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly design_uuid: string;
            };
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["SavedDesign"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["DesignBody"];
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
    readonly studio_delete_design: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly design_uuid: string;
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
    readonly studio_rename_design: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly design_uuid: string;
            };
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["NewTitle"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["DesignSummary"];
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
    readonly studio_get_dictionary: {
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
                    readonly "application/json": components["schemas"]["TermsAnswerBody"];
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
    readonly studio_save_dictionary_term: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["TermRequest"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["TermBody"];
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
    readonly studio_import_dictionary: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["ImportRequest"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["TermsAnswerBody"];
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
    readonly studio_suggest_dictionary_terms: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["SuggestRequest"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["SuggestionsAnswerBody"];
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
    readonly studio_update_dictionary_term: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly entry_uuid: string;
            };
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["TermRequest"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["TermBody"];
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
    readonly studio_delete_dictionary_term: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly entry_uuid: string;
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
    readonly studio_get_studio_settings: {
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
                    readonly "application/json": components["schemas"]["SettingsAnswerBody"];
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
    readonly studio_save_studio_settings: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["SettingsChange"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["SettingsAnswerBody"];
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
    readonly studio_list_transcripts: {
        readonly parameters: {
            readonly query: {
                /** @description The files, each as a file_uuid of its own */
                readonly file_uuid: readonly string[] | null;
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
                    readonly "application/json": components["schemas"]["TranscriptsAnswerBody"];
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
    readonly studio_request_transcript: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["TranscriptRequest"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["TranscriptWhole"];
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
    readonly studio_get_transcript_quota: {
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
                    readonly "application/json": components["schemas"]["TranscriptQuota"];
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
    readonly studio_get_transcript: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly transcript_uuid: string;
            };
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
                    readonly "application/json": components["schemas"]["TranscriptWhole"];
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
    readonly studio_export_subtitles: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                readonly transcript_uuid: string;
                readonly export_format: "srt" | "vtt";
            };
            readonly cookie?: never;
        };
        readonly requestBody?: never;
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly "Content-Type"?: string;
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/x-subrip": string;
                    readonly "text/vtt": string;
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
    readonly studio_uploads_simple_upload: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "multipart/form-data": {
                    /** Format: binary */
                    readonly file: File;
                };
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileBody"];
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
            /** @description Request Timeout */
            readonly 408: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["Refusal"];
                };
            };
            /** @description Request Entity Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["Refusal"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
    readonly studio_uploads_complete_multipart_upload: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["FinishBody"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileBody"];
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
            /** @description Request Entity Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["Refusal"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
    readonly studio_uploads_initiate_multipart_upload: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: {
                /** @description Read, but every request starts a new upload */
                readonly "Idempotency-Key"?: string;
            };
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["StartBody"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["StartAnswerBody"];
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
            /** @description Request Entity Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["Refusal"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
    readonly studio_uploads_presign_multipart_part: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["PartInputBody"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["PartAnswerBody"];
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
    readonly studio_highlight_words: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["HighlightsRequest"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["HighlightsAnswerBody"];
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
    readonly studio_normalize_words: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["CleanRequest"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["WordsAnswerBody"];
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
    readonly studio_retime_words: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["RetimeRequest"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["WordsAnswerBody"];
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
    readonly studio_subtitle_files: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["SubtitlesRequest"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["SubtitlesBody"];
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
    readonly support_events: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody?: never;
        readonly responses: {
            /** @description Server-sent events */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "text/event-stream": string;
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
    readonly support_messages: {
        readonly parameters: {
            readonly query?: {
                /** @description The oldest message that the app has */
                readonly before?: string;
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
                    readonly "application/json": components["schemas"]["MessageListAnswerBody"];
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
    readonly support_send: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["SendInputBody"];
            };
        };
        readonly responses: {
            /** @description Created */
            readonly 201: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["SupportMessageBody"];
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
    readonly support_read: {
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
    readonly support_unread: {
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
                    readonly "application/json": components["schemas"]["UnreadRepliesAnswerBody"];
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
    readonly support_uploads_simple_upload: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "multipart/form-data": {
                    /** Format: binary */
                    readonly file: File;
                };
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileBody"];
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
            /** @description Request Timeout */
            readonly 408: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["Refusal"];
                };
            };
            /** @description Request Entity Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["Refusal"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
    readonly user_edit_info_legacy: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["ChangeBody"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ProfileBody"];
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
    readonly user_get_info_legacy: {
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
                    readonly "application/json": components["schemas"]["ProfileBody"];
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
    readonly user_get_info: {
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
                    readonly "application/json": components["schemas"]["ProfileBody"];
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
    readonly user_edit_user_info: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["ChangeBody"];
            };
        };
        readonly responses: {
            /** @description OK */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ProfileBody"];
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
    readonly user_get_active_subscription: {
        readonly parameters: {
            readonly query?: {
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
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["SubscriptionBody"];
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
    readonly user_get_subscription_plans: {
        readonly parameters: {
            readonly query?: {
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
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["SoldAnswerBody"];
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
    readonly user_purchase_subscription: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["PurchaseInputBody"];
            };
        };
        readonly responses: {
            /** @description Created */
            readonly 201: {
                headers: {
                    readonly "Cache-Control"?: string;
                    readonly Location?: string;
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["PaymentBody"];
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
    readonly wallet_get_current_user_wallet: {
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
                    readonly "application/json": components["schemas"]["WalletAnswerBody"];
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
    readonly wallet_charge_wallet: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["ChargeInputBody"];
            };
        };
        readonly responses: {
            /** @description Created */
            readonly 201: {
                headers: {
                    readonly "Cache-Control"?: string;
                    readonly Location?: string;
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["PaymentBody"];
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
    readonly wallet_get_topup_policy: {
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
                    readonly "application/json": components["schemas"]["PolicyAnswerBody"];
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
    readonly wallet_get_topup_quote: {
        readonly parameters: {
            readonly query: {
                readonly amount_usdmicro: number;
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
                    readonly "application/json": components["schemas"]["QuoteAnswerBody"];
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
    readonly wallet_get_wallet_transactions: {
        readonly parameters: {
            readonly query?: {
                readonly type?: "DEPOSIT" | "WITHDRAW" | "REFUND";
                readonly source?: "admin" | "ai_gateway_request" | "ai_task_message" | "llm_gateway_request" | "subscription";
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
    readonly wallet_get_current_user_wallet_legacy: {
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
                    readonly "application/json": components["schemas"]["WalletAnswerBody"];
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
}
type FlattenedDeepRequired<T> = {
    [K in keyof T]-?: FlattenedDeepRequired<T[K] extends unknown[] | undefined | null ? Extract<T[K], unknown[]>[number] : T[K]>;
};
type ReadonlyArray<T> = [
    Exclude<T, undefined>
] extends [
    unknown[]
] ? Readonly<Exclude<T, undefined>> : Readonly<Exclude<T, undefined>[]>;
export const pathsApiV1AiRegistryModelsGetParametersQuerySupported_inputsValues: ReadonlyArray<NonNullable<FlattenedDeepRequired<paths>["/api/v1/ai-registry/models"]["get"]["parameters"]["query"]["supported_inputs"]>[number]> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const pathsApiV1AiRegistryModelsGetParametersQuerySupported_outputsValues: ReadonlyArray<NonNullable<FlattenedDeepRequired<paths>["/api/v1/ai-registry/models"]["get"]["parameters"]["query"]["supported_outputs"]>[number]> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const pathsApiV1AiTaskGetParametersQueryTask_typeValues: ReadonlyArray<FlattenedDeepRequired<paths>["/api/v1/ai-task"]["get"]["parameters"]["query"]["task_type"]> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const pathsApiV1AiTaskListGetParametersQueryTask_typeValues: ReadonlyArray<FlattenedDeepRequired<paths>["/api/v1/ai-task/list"]["get"]["parameters"]["query"]["task_type"]> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const pathsApiV1LlmGatewayRequestsGetParametersQueryStatusValues: ReadonlyArray<FlattenedDeepRequired<paths>["/api/v1/llm-gateway/requests"]["get"]["parameters"]["query"]["status"]> = ["RESERVED", "SETTLED", "RELEASED"];
export const pathsApiV1StudioTranscriptsTranscript_uuidSubtitlesExport_formatGetParametersPathExport_formatValues: ReadonlyArray<FlattenedDeepRequired<paths>["/api/v1/studio/transcripts/{transcript_uuid}/subtitles/{export_format}"]["get"]["parameters"]["path"]["export_format"]> = ["srt", "vtt"];
export const pathsApiV1UserSubscriptionActiveGetParametersQueryKindValues: ReadonlyArray<FlattenedDeepRequired<paths>["/api/v1/user/subscription/active"]["get"]["parameters"]["query"]["kind"]> = ["core", "caption"];
export const pathsApiV1UserSubscriptionPlansGetParametersQueryKindValues: ReadonlyArray<FlattenedDeepRequired<paths>["/api/v1/user/subscription/plans"]["get"]["parameters"]["query"]["kind"]> = ["core", "caption"];
export const pathsApiV1WalletTransactionsGetParametersQueryTypeValues: ReadonlyArray<FlattenedDeepRequired<paths>["/api/v1/wallet/transactions"]["get"]["parameters"]["query"]["type"]> = ["DEPOSIT", "WITHDRAW", "REFUND"];
export const pathsApiV1WalletTransactionsGetParametersQuerySourceValues: ReadonlyArray<FlattenedDeepRequired<paths>["/api/v1/wallet/transactions"]["get"]["parameters"]["query"]["source"]> = ["admin", "ai_gateway_request", "ai_task_message", "llm_gateway_request", "subscription"];
export const accessAnswerBodyToken_typeValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["AccessAnswerBody"]["token_type"]> = ["bearer"];
export const animatorAfterValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Animator"]["after"]> = ["revert", "keep"];
export const animatorEaseValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Animator"]["ease"]> = ["linear", "power2.out", "power3.out", "power2.inOut", "back.out", "bounce.out", "elastic.out", "expo.out", "sine.inOut"];
export const animatorFromValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Animator"]["from"]> = ["page", "word"];
export const animatorTriggerValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Animator"]["trigger"]> = ["enter", "exit", "active", "loop"];
export const decorationKindValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Decoration"]["kind"]> = ["pill", "underline", "marker", "wipe", "frame", "strike", "squiggle", "circle", "sparkle", "shine", "progress"];
export const decorationRevealValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Decoration"]["reveal"]> = ["fade", "sweep"];
export const decorationSelectStatesValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["DecorationSelect"]["states"][number]> = ["upcoming", "active", "spoken"];
export const detailsAnswerBodyCurrencyValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["DetailsAnswerBody"]["currency"]> = ["IRR"];
export const estimateTaskTask_typeValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["EstimateTask"]["task_type"]> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const fileBodyMedia_metadataKindValues: ReadonlyArray<NonNullable<FlattenedDeepRequired<components>["schemas"]["FileBody"]["media_metadata"]>["kind"]> = ["image", "video", "audio"];
export const generateTaskTask_typeValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["GenerateTask"]["task_type"]> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const highlightsRequestDensityValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["HighlightsRequest"]["density"]> = ["low", "medium", "high"];
export const lLMModelProtocolsValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["LLMModel"]["protocols"][number]> = ["openai_chat", "openai_responses", "anthropic_messages"];
export const lLMRefusalReasonValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["LLMRefusal"]["reason"]> = ["insufficient_balance", "key_limit", "daily_limit", "monthly_limit", "rate_limit", "model_not_found", "unsupported_request", "unavailable"];
export const lLMRequestStatusValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["LLMRequest"]["status"]> = ["RESERVED", "SETTLED", "RELEASED"];
export const layoutAnchorValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Layout"]["anchor"]> = ["top", "middle", "bottom"];
export const layoutPagingValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Layout"]["paging"]> = ["word", "sentence", "auto"];
export const layoutSafeZoneValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Layout"]["safeZone"]> = ["none", "reels"];
export const letterAlignValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Letter"]["align"]> = ["center", "left", "right"];
export const modelSummarySupported_inputsValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["ModelSummary"]["supported_inputs"][number]> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const modelSummarySupported_outputsValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["ModelSummary"]["supported_outputs"][number]> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const newTokenBodyScopesValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["NewTokenBody"]["scopes"][number]> = ["ai_registry:read", "ai_task:read", "ai_task:write", "file_manager:read", "file_manager:write", "llm_gateway:write", "studio:read", "studio:write"];
export const newTokenBodyToken_typeValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["NewTokenBody"]["token_type"]> = ["bearer"];
export const newTokenRequestScopesValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["NewTokenRequest"]["scopes"][number]> = ["ai_registry:read", "ai_task:read", "ai_task:write", "file_manager:read", "file_manager:write", "llm_gateway:write", "studio:read", "studio:write"];
export const offeredModelAnswerBodySupported_inputsValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["OfferedModelAnswerBody"]["supported_inputs"][number]> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const offeredModelAnswerBodySupported_outputsValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["OfferedModelAnswerBody"]["supported_outputs"][number]> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const paymentBodyCurrencyValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["PaymentBody"]["currency"]> = ["IRR"];
export const paymentBodyFinancial_statusValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["PaymentBody"]["financial_status"]> = ["PENDING", "SUCCEEDED", "CLOSED"];
export const paymentBodyFulfillment_statusValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["PaymentBody"]["fulfillment_status"]> = ["NOT_READY", "PENDING", "SUCCEEDED", "NEEDS_REVIEW"];
export const paymentBodyStatusValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["PaymentBody"]["status"]> = ["PENDING", "SUCCEEDED", "FAILED", "EXPIRED"];
export const planBodyCurrencyValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["PlanBody"]["currency"]> = ["IRR"];
export const planBodyKindValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["PlanBody"]["kind"]> = ["core", "caption"];
export const planRowKindValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["PlanRow"]["kind"]> = ["core", "caption"];
export const presetRequestSchema_versionValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["PresetRequest"]["schema_version"]> = [1];
export const publicAnswerBodyFrom_currencyValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["PublicAnswerBody"]["from_currency"]> = ["USD", "IRR", "USDMICRO"];
export const publicAnswerBodyTo_currencyValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["PublicAnswerBody"]["to_currency"]> = ["USD", "IRR", "USDMICRO"];
export const readinessBodyDatabaseValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["ReadinessBody"]["database"]> = ["healthy", "unhealthy"];
export const readinessBodyPaymentValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["ReadinessBody"]["payment"]> = ["healthy", "degraded"];
export const readinessBodyStatusValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["ReadinessBody"]["status"]> = ["healthy", "unhealthy"];
export const roleRuleWhenValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["RoleRule"]["when"]> = ["number", "longest", "last"];
export const selectorPositionValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Selector"]["position"]> = ["any", "first", "last", "odd", "even"];
export const selectorScopeValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Selector"]["scope"]> = ["page", "line", "word", "char"];
export const selectorStatesValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Selector"]["states"][number]> = ["upcoming", "active", "spoken"];
export const startAnswerBodyNext_stepValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["StartAnswerBody"]["next_step"]> = ["password", "registration"];
export const supportMessageBodyPhoto_statusValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["SupportMessageBody"]["photo_status"]> = ["pending", "ready", "failed"];
export const supportMessageBodySenderValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["SupportMessageBody"]["sender"]> = ["user", "team"];
export const taskTask_typeValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Task"]["task_type"]> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const taskErrorActionValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["TaskError"]["action"]> = ["MODIFY_INPUT", "RETRY_LATER", "RETRY_NOW", "CONTACT_SUPPORT"];
export const taskErrorReasonValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["TaskError"]["reason"]> = ["CONTENT_POLICY", "INVALID_INPUT", "RATE_LIMITED", "PROVIDER_UNAVAILABLE", "PROVIDER_TIMEOUT", "PROVIDER_OUT_OF_CREDIT", "PROVIDER_AUTH_FAILED", "PLATFORM_CONFIGURATION", "PROVIDER_FAILED", "INTERNAL", "OPERATOR"];
export const taskMessageRoleValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["TaskMessage"]["role"]> = ["SYSTEM", "USER", "ASSISTANT", "TOOL", "FUNCTION", "INLINE"];
export const taskMessageTask_statusValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["TaskMessage"]["task_status"]> = ["PENDING", "IN_PROGRESS", "SUCCESS", "FAILED"];
export const templateVersionValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Template"]["version"]> = [1];
export const tokenBodyScopesValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["TokenBody"]["scopes"][number]> = ["ai_registry:read", "ai_task:read", "ai_task:write", "file_manager:read", "file_manager:write", "llm_gateway:write", "studio:read", "studio:write"];
export const transactionBodyTypeValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["TransactionBody"]["type"]> = ["DEPOSIT", "WITHDRAW", "REFUND"];
export const transcriptQuotaStatusValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["TranscriptQuota"]["status"]> = ["OK", "LOW", "LAST", "REACHED"];
export const transcriptRequestLanguageValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["TranscriptRequest"]["language"]> = ["auto", "en", "fa"];
export const transcriptSummaryStatusValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["TranscriptSummary"]["status"]> = ["PROCESSING", "COMPLETED", "FAILED"];
export const transcriptWholeStatusValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["TranscriptWhole"]["status"]> = ["PROCESSING", "COMPLETED", "FAILED"];
