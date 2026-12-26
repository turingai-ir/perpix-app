type GeneratedJsonValue =
  | string
  | number
  | boolean
  | null
  | { readonly [key: string]: GeneratedJsonValue }
  | readonly GeneratedJsonValue[];
type GeneratedJsonObject = { readonly [key: string]: GeneratedJsonValue };
type GeneratedJsonArray = readonly GeneratedJsonValue[];

export interface paths {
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
         * @description Use credentials: include and X-CSRF-TOKEN. Coordinate refresh across tabs. Requests within 60 seconds share one new token; the session expires 30 days after its last refresh.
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
    readonly "/api/v1/user/subscription/plans": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** Get Subscription Plans */
        readonly get: operations["user_get_subscription_plans"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/user/subscription/active": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** Get Active Subscription */
        readonly get: operations["user_get_active_subscription"];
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
        /** Purchase Subscription */
        readonly post: operations["user_purchase_subscription"];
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
         * @description The user's studio v2 designs, the most recently changed first.
         */
        readonly get: operations["studio_list_designs"];
        readonly put?: never;
        /**
         * Create Design
         * @description Start an empty design on a canvas of the given size.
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
        /**
         * Get Design
         * @description The whole design, with its document.
         */
        readonly get: operations["studio_get_design"];
        /**
         * Save Design
         * @description Replace the design's document, from the `revision` the caller last read; a save from an older one is a 409.
         */
        readonly put: operations["studio_save_design"];
        readonly post?: never;
        /**
         * Delete Design
         * @description Remove the design for good.
         */
        readonly delete: operations["studio_delete_design"];
        readonly options?: never;
        readonly head?: never;
        /**
         * Rename Design
         * @description Change the design's title. Its `revision` stays, so an editor open on it can still save.
         */
        readonly patch: operations["studio_rename_design"];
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
         * @description The transcripts of these files, without words: what a design needs to know when it opens.
         */
        readonly get: operations["studio_list_transcripts"];
        readonly put?: never;
        /**
         * Request Transcript
         * @description Make the subtitles of a file; this is the only step that costs PerPix money.
         *
         *     In the app (a session) it is free for the user, who needs no balance but still needs the studio scope and access
         *     to the model. With an API token (`studio:write`) it is pay-as-you-go: no plan is needed, the Wallet reserves the
         *     price from the length of the file and settles it when the transcript ends (402 if the balance is too low; a
         *     failed transcript costs nothing), and a file may be at most 30 minutes long. A request reuses the current transcript unless it explicitly names it for replacement. A running transcript is always reused. A new attempt counts toward the daily limit of the user's plan (`transcript_daily_limit`), because PerPix pays for each; a failed attempt and a reused transcript do not.
         *     Read it again (`GET /{uuid}`) until it is no longer PROCESSING.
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
         * @description How many new subtitle transcripts the user has left today, so the app can say so before they ask for one.
         *
         *     Counted the way `POST /transcripts` counts, but reading it costs nothing and takes no lock. Reusing a transcript
         *     that already exists does not use one up, so a user at the limit may still be answered for such a file.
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
         * @description The subtitles as a file, SRT or WebVTT, made from the stored words; free, once the transcript is done.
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
    readonly "/api/v1/studio/caption-presets": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * List Caption Presets
         * @description The presets to pick from: the admin's visible ones and the user's own, with the plan's limit.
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
         * @description Save a preset of the user's own, if the plan has room.
         */
        readonly post: operations["studio_create_caption_preset"];
        readonly delete?: never;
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
         * @description Save a copy of a visible admin preset as the user's own; later changes to the original do not reach it.
         */
        readonly post: operations["studio_copy_caption_preset"];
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
         * @description Replace one of the user's own presets; this works even when the plan now allows fewer.
         */
        readonly put: operations["studio_update_caption_preset"];
        readonly post?: never;
        /**
         * Delete Caption Preset
         * @description Remove one of the user's own presets, freeing a place under the plan's limit.
         */
        readonly delete: operations["studio_delete_caption_preset"];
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
         * @description The user's brand and studio preferences, the same on every device. They do not expire.
         */
        readonly get: operations["studio_get_studio_settings"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        /**
         * Save Studio Settings
         * @description Replace the sections sent and keep the others.
         */
        readonly patch: operations["studio_save_studio_settings"];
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
         * @description The user's own terms: how they want each written, and the ways the speech recognizer hears it.
         *
         *     Every new transcript writes these terms the user's way (`پر پیکس` becomes `PerPix`).
         */
        readonly get: operations["studio_get_dictionary"];
        readonly put?: never;
        /**
         * Save Dictionary Term
         * @description Keep a term. One the user already has with this spelling gets the new ways of hearing it added.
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
         * @description Keep many pairs at once (a pasted list); pairs with the same preferred spelling become one term.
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
         * @description Which of the user's edits are worth remembering as terms; nothing is saved by asking.
         *
         *     Send the `corrections` the app found, or the words before and after the edit and the replaced ones are found here.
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
         * @description Replace a term's spelling and ways of hearing it.
         */
        readonly put: operations["studio_update_dictionary_term"];
        readonly post?: never;
        /**
         * Delete Dictionary Term
         * @description Forget a term; transcripts already made keep what they were written with.
         */
        readonly delete: operations["studio_delete_dictionary_term"];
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
         * @description The time of the words of a caption after its text was edited, the same for every app.
         *
         *     A word the edit left alone keeps its time and marks; words typed in the place of others take their time by the
         *     length of their letters; a word added takes the pause it lands in. Nothing is stored. The words come back in the
         *     order of `text`.
         */
        readonly post: operations["studio_retime_words"];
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
         * @description Which words of a caption are worth drawing in the key style, the same for every app.
         *
         *     One or two words in a sentence at most, never two side by side, and a small share of all the words: numbers,
         *     brands and Latin terms, terms of the user's own dictionary and long content words, never the words that only
         *     hold a sentence together. The same words always give the same key words. The answer is kept for the words, the
         *     density and the user's terms, so asking again returns it as it was. Nothing is paid for.
         *
         *     `emojis` are the words that get an emoji over them: at most one in a sentence. A `suggested_emoji` wins,
         *     on a key word first; a sentence without one is matched against a fixed table of words that name one clear
         *     thing.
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
         * @description The words of a caption cleaned the one way every app keeps them.
         *
         *     Persian marks (`؟ ، ؛`), no empty word, in the order they start, each at least `min_word_ms` long, and none
         *     overlapping the next. Cleaning words that are already clean changes nothing. Nothing is stored.
         */
        readonly post: operations["studio_normalize_words"];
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
         * @description The SRT and WebVTT of a caption's words as the user left them, the same for every app.
         *
         *     The words are cleaned first (see `/words/normalize`), then cut into subtitles by the same rules as the first
         *     transcript: a pause, a sentence end, line length and a longest time on screen. Nothing is stored.
         */
        readonly post: operations["studio_subtitle_files"];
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
         * Studio Simple Upload
         * @description Upload a recording or video up to 5 MiB for a transcript. Larger files (up to 30 minutes) use the multipart routes below. The file is deleted automatically 24 hours later; send the returned uuid to POST /studio/transcripts.
         */
        readonly post: operations["studio_studio_simple_upload"];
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
         * Studio Initiate Upload
         * @description Start a multipart upload for a file over 5 MiB. Send each 5 MiB part to the URL from presign-part, then call complete.
         */
        readonly post: operations["studio_studio_initiate_upload"];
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
        /** Studio Presign Part */
        readonly post: operations["studio_studio_presign_part"];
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
         * Studio Complete Upload
         * @description Finish a multipart upload. The returned uuid is what POST /studio/transcripts takes.
         */
        readonly post: operations["studio_studio_complete_upload"];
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
        /** Charge Wallet */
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
    readonly "/api/v1/payment-events": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** Stream the authenticated user's payment changes */
        readonly get: operations["payment_events_stream_payment_events"];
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
        readonly get: operations["payment_intents_get_payment_intents"];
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
         * @description Initiates a retry execution for a failed or expired payment intent. Core creates the execution UUID.
         */
        readonly post: operations["payment_intents_retry_payment"];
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
        /**
         * Get payment intent status
         * @description Retrieves the current status of a payment intent owned by the authenticated user.
         */
        readonly get: operations["payment_intents_get_payment_intent"];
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
        readonly get: operations["payment_intents_get_payment_details"];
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
        readonly get: operations["payment_executions_get_payment_execution"];
        readonly put?: never;
        readonly post?: never;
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
         * @description Reads remote payment evidence without creating a payment, then redirects to the frontend.
         */
        readonly get: operations["payment_return_payment_return"];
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
         * @description Verifies Core database and reports payment subsystem readiness. Provider outages do not fail Core readiness.
         */
        readonly get: operations["readiness_readiness"];
        readonly put?: never;
        readonly post?: never;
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
         * @description Private upload up to 5 MiB; the body must arrive within the upload body timeout (408, below the CDN's 60s limit). With managed media validation enabled: 413 size, 415 unsupported/mismatched format, 422 invalid media, 503 temporary unavailability. Request body is limited to 5 MiB plus 64 KiB multipart overhead. Each POST creates a new upload; no automatic POST retry or idempotency guarantee.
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
        /** List User Files */
        readonly get: operations["file_manager_list_user_files"];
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
        /** Get File Presigned Urls */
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
         * @description Replace file bytes while retaining its UUID and MIME. Managed replacement validates up to 100 MiB before storage and atomically updates object identity and media facts using CAS. Missing/foreign/expired files return 404; legacy/public managed targets or concurrent changes return 409. Invalid media returns 413/415/422, temporary failures 503. Unknown outcomes are retained for reconciliation; do not blindly retry writes.
         */
        readonly put: operations["file_manager_replace_file"];
        readonly post?: never;
        /**
         * Delete File
         * @description Delete an active owned file. Managed files are logically retired in a transaction committed before success; held bytes remain until claimed cleanup. Missing, expired, deleted or foreign files return 404. Legacy files retain their existing deletion behavior. A failed or unknown commit returns an error; inspect current state before retrying.
         */
        readonly delete: operations["file_manager_delete_file"];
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
         * @description Managed uploads accept an optional UUID Idempotency-Key scoped to the current owner. Reuse the key and identical payload to recover an uncertain initiation. Without a key, every POST creates a new upload. Returned object_name is opaque and must be reused unchanged.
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
        /** Presign Multipart Part */
        readonly post: operations["file_manager_presign_multipart_part"];
        readonly delete?: never;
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
         * @description Managed completion binds all fields and canonical parts to the initiated operation, probes the exact completed object and atomically attaches media facts. Retry the same payload after temporary failure; Complete is never reissued. Legacy uploads require the legacy route configuration.
         */
        readonly post: operations["file_manager_complete_multipart_upload"];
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
         * @description Header-only Bearer access. Live notifications have no replay or Last-Event-ID support. Connect before fetching a snapshot with GET /ai-task/list or /ai-task/{task_uuid}; refetch on notifications. The connected comment follows broker subscription readiness. Heartbeat and session checks every 15 seconds. Access expiry or revocation sends auth_error (token_expired/token_revoked), then closes the stream.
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
        /** Generate Task */
        readonly post: operations["ai_task_generate_task"];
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
        /** Estimate Task Cost */
        readonly post: operations["ai_task_estimate_task_cost"];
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
        /** Get Task Result */
        readonly get: operations["ai_task_get_task_result"];
        readonly put?: never;
        readonly post?: never;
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
    readonly "/api/v1/ai-task": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** Get Tasks List */
        readonly get: operations["ai_task_get_tasks_list"];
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
        /** Get Task */
        readonly get: operations["ai_task_get_task"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/api/v1/ai-registry/models": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** List Models */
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
    readonly "/api/v1/llm-gateway/keys/usage": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** Today's and this month's spending of your API keys (keys that spent nothing are left out) */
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
        /** Active LLM models with customer pricing (no provider keys or upstream costs) */
        readonly get: operations["llm_gateway_models"];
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
        /** Your recent LLM gateway requests, newest first */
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
        /** Your daily LLM gateway spend, status counts, and per-model and per-key breakdown */
        readonly get: operations["llm_gateway_usage_daily"];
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
        /** Requests of your API keys that were turned away, counted per key and reason, latest first */
        readonly get: operations["llm_gateway_refusals"];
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
         * AiRegistryLlmTokenRates
         * @description Base per-1M-token rates with an optional long-context tier.
         */
        readonly AiRegistryLlmTokenRates: {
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
            readonly long_context?: components["schemas"]["AiRegistryLlmTokenTier"] | null;
        };
        /**
         * AiRegistryLlmTokenTier
         * @description Per-1M-token rates in integer usdmicro; a null cache rate bills cache tokens at the input rate.
         */
        readonly AiRegistryLlmTokenTier: {
            /** Input */
            readonly input: number;
            /** Output */
            readonly output: number;
            /** Cache Read */
            readonly cache_read?: number | null;
            /** Cache Creation */
            readonly cache_creation?: number | null;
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
         * AiRegistryModelOwnerEnum
         * @enum {string}
         */
        readonly AiRegistryModelOwnerEnum: "ALIBABA" | "OPEN_AI" | "GOOGLE" | "BLACK_FOREST_LABS" | "K_LING_AI" | "BRIA" | "BYTE_DANCE" | "HEYGEN" | "IMAGINE_ART" | "LIGHT_TICKS" | "MID_JOURNEY" | "META" | "MINI_MAX" | "PIX_VERSE" | "PRUNA_AI" | "RUNWAY" | "SOURCE_FUL" | "VIDU" | "IDEOGRAM" | "X_AI" | "ANTHROPIC" | "DEEP_SEEK";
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
            /** @description Per-1M-token customer rates (usdmicro) of the highest-priority active LLM provider. */
            readonly customer_pricing?: components["schemas"]["AiRegistryLlmTokenRates"] | null;
            /** @description Model-level vendor official per-1M-token rates (usdmicro), used to show savings. */
            readonly official_pricing?: components["schemas"]["AiRegistryLlmTokenRates"] | null;
        };
        /**
         * AiRegistryModelSupportedTypesEnum
         * @enum {string}
         */
        readonly AiRegistryModelSupportedTypesEnum: "TEXT" | "IMAGE" | "AUDIO" | "VIDEO";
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
            readonly task_status?: components["schemas"]["AiTaskMessageStatusEnum"] | null;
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
        readonly AiTaskMessageStatusEnum: "PENDING" | "IN_PROGRESS" | "SUCCESS" | "FAILED";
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
        /**
         * AiTaskRuleEnum
         * @enum {string}
         */
        readonly AiTaskRuleEnum: "SYSTEM" | "USER" | "ASSISTANT" | "TOOL" | "FUNCTION" | "INLINE";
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
            readonly ease: "linear" | "power2.out" | "power3.out" | "power2.inOut" | "back.out" | "bounce.out" | "elastic.out" | "expo.out" | "sine.inOut";
            /**
             * Props
             * @description Each is [from, to]. Opacity, scale, scaleX, scaleY and reveal multiply; x and y (in font sizes), rotate and skewX (degrees), blur (px) and glow add; tint (0 to 1) mixes the text colour toward `tint`.
             */
            readonly props: {
                readonly [key: string]: readonly [
                    number,
                    number
                ];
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
        /**
         * ApplicationErrorCode
         * @enum {integer}
         */
        readonly ApplicationErrorCode: 900 | 901 | 902 | 999 | 1000 | 1100 | 1103 | 1104 | 1106 | 1107 | 1108 | 1109 | 1200 | 1201 | 1202 | 1203 | 1204 | 1205 | 1206 | 1300 | 1301 | 1302 | 1303 | 1304 | 1305 | 1306 | 1307 | 1308 | 1309 | 1310 | 1400 | 1401 | 1402 | 1500 | 1501 | 1502 | 1503 | 1504 | 1505 | 1506 | 1507 | 1600 | 1601 | 1602 | 1603 | 1604 | 1605 | 1700 | 1701 | 1702 | 1800 | 1801 | 1802 | 1803 | 1804 | 1805 | 1806 | 1807 | 1808 | 1810 | 1811 | 1812 | 1813 | 1814 | 1815 | 1816 | 1900 | 1901 | 1904 | 1906 | 1907 | 1908 | 1909 | 1910 | 1911 | 1912 | 1913 | 1914 | 1915 | 1916;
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
             * @default null
             */
            readonly request_id: string | null;
            /**
             * Retry After
             * @description Seconds until a rate-limited request can retry.
             * @default null
             */
            readonly retry_after: number | null;
            /**
             * Required Scopes
             * @description Subscription scopes required to perform the operation.
             * @default null
             */
            readonly required_scopes: readonly string[] | null;
            /**
             * Required Kind
             * @description Subscription kind (core or caption) the user has to buy to perform the operation.
             * @default null
             */
            readonly required_kind: string | null;
        };
        /** AuthStartRequest */
        readonly AuthStartRequest: {
            /**
             * Phone Number
             * @example +989123456789
             */
            readonly phone_number: string;
        };
        readonly AuthStartResponse: components["schemas"]["PasswordStepResponse"] | components["schemas"]["RegistrationStepResponse"];
        /** Base */
        readonly Base: {
            readonly font: components["schemas"]["Font"];
            readonly text: components["schemas"]["Text"];
            readonly fill: components["schemas"]["Fill"];
            readonly stroke: components["schemas"]["Stroke"];
            readonly shadow: components["schemas"]["Shadow"];
        };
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
            /** @description The copy's name; the original's when left out. */
            readonly name?: components["schemas"]["StoredName"] | null;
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
            readonly title: components["schemas"]["StoredName"];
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
        /**
         * CurrencyUnitEnum
         * @enum {string}
         */
        readonly CurrencyUnitEnum: "USD" | "IRR" | "USDMICRO";
        /** Decoration */
        readonly Decoration: {
            /**
             * Kind
             * @enum {string}
             */
            readonly kind: "pill" | "underline" | "marker" | "wipe" | "frame" | "strike" | "squiggle" | "circle" | "sparkle" | "shine" | "progress";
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
             * @description When the design ends and is removed: 30 days after its last change. Local copies go with it.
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
             * @description When the design ends and is removed: 30 days after its last change.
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
        /** Emoji */
        readonly Emoji: {
            /** Enabled */
            readonly enabled: boolean;
            /** Size */
            readonly size: number;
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
        /** FileManagerUploadFileResponse */
        readonly FileManagerUploadFileResponse: {
            /** File Name */
            readonly file_name: string;
            /** File Size */
            readonly file_size: number;
            /** Content Type */
            readonly content_type: string;
            readonly media_metadata?: components["schemas"]["FileManagerMediaMetadataResponse"] | null;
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
        /**
         * GenerationFailureActionEnum
         * @description What the client should offer the user after a failure.
         * @enum {string}
         */
        readonly GenerationFailureActionEnum: "MODIFY_INPUT" | "RETRY_LATER" | "RETRY_NOW" | "CONTACT_SUPPORT";
        /**
         * GenerationFailureReasonEnum
         * @description Why a generation failed, as far as the user can act on it; the provider's own code is kept apart.
         * @enum {string}
         */
        readonly GenerationFailureReasonEnum: "CONTENT_POLICY" | "INVALID_INPUT" | "RATE_LIMITED" | "PROVIDER_UNAVAILABLE" | "PROVIDER_TIMEOUT" | "PROVIDER_OUT_OF_CREDIT" | "PROVIDER_AUTH_FAILED" | "PLATFORM_CONFIGURATION" | "PROVIDER_FAILED" | "INTERNAL" | "OPERATOR";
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
            readonly pairs: readonly components["schemas"]["ImportedPairRequest"][];
        };
        /**
         * ImportedPairRequest
         * @description Unlike a pair that suggestions are asked for, this one is kept.
         */
        readonly ImportedPairRequest: {
            /** @description What the recognizer wrote. */
            readonly heard: components["schemas"]["StoredText"];
            /** @description What the user wants it to be. */
            readonly preferred: components["schemas"]["StoredText"];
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
        readonly "JsonArray-Input": GeneratedJsonArray;
        readonly "JsonArray-Output": GeneratedJsonArray;
        readonly "JsonObject-Input": GeneratedJsonObject;
        readonly "JsonObject-Output": GeneratedJsonObject;
        readonly "JsonValue-Input": GeneratedJsonValue;
        readonly "JsonValue-Output": GeneratedJsonValue;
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
        /**
         * LlmProtocolEnum
         * @description Wire format the Go gateway speaks to the upstream for one target.
         * @enum {string}
         */
        readonly LlmProtocolEnum: "openai_chat" | "openai_responses" | "anthropic_messages";
        /** LlmPublicModelResponse */
        readonly LlmPublicModelResponse: {
            /** Name */
            readonly name: string;
            /** Public Id */
            readonly public_id: string;
            /** Display Name */
            readonly display_name: string | null;
            /** Protocols */
            readonly protocols: readonly components["schemas"]["LlmProtocolEnum"][];
            readonly customer_pricing: components["schemas"]["TokenRatesSchema"];
            readonly official_pricing?: components["schemas"]["TokenRatesSchema"] | null;
            readonly failover_pricing?: components["schemas"]["TokenRatesSchema"] | null;
            /** Failover Available */
            readonly failover_available: boolean;
            /** Supports Prompt Cache */
            readonly supports_prompt_cache: boolean;
        };
        /**
         * LlmRefusalReasonEnum
         * @description Why the gateway turned a request away before any provider saw it.
         * @enum {string}
         */
        readonly LlmRefusalReasonEnum: "insufficient_balance" | "key_limit" | "daily_limit" | "monthly_limit" | "rate_limit" | "model_not_found" | "unsupported_request" | "unavailable";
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
            /** By Key */
            readonly by_key: readonly components["schemas"]["LlmUserKeyUsageResponse"][];
        };
        /** LlmUserKeyUsageResponse */
        readonly LlmUserKeyUsageResponse: {
            /** Token Uuid */
            readonly token_uuid: string | null;
            /** Requests */
            readonly requests: number;
            /** Charged Usdmicro */
            readonly charged_usdmicro: number;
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
        /** LlmUserRefusalResponse */
        readonly LlmUserRefusalResponse: {
            /**
             * Token Uuid
             * Format: uuid
             */
            readonly token_uuid: string;
            readonly reason: components["schemas"]["LlmRefusalReasonEnum"];
            /** Count */
            readonly count: number;
            /**
             * Last At
             * Format: date-time
             */
            readonly last_at: string;
            /** Last Model Name */
            readonly last_model_name: string | null;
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
        readonly MachineScope: "ai_registry:read" | "ai_task:read" | "ai_task:write" | "file_manager:read" | "file_manager:write" | "llm_gateway:write" | "studio:read" | "studio:write";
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
        readonly PaymentExecutionStatus: "PENDING" | "SUCCEEDED" | "FAILED" | "EXPIRED";
        /**
         * PaymentFinancialStatus
         * @enum {string}
         */
        readonly PaymentFinancialStatus: "PENDING" | "SUCCEEDED" | "CLOSED";
        /**
         * PaymentFulfillmentStatus
         * @enum {string}
         */
        readonly PaymentFulfillmentStatus: "NOT_READY" | "PENDING" | "SUCCEEDED" | "NEEDS_REVIEW";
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
        /** RenameDesignRequest */
        readonly RenameDesignRequest: {
            readonly title: components["schemas"]["StoredName"];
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
            readonly language?: components["schemas"]["StudioTranscriptLanguage"] | null;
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
        /** SaveCaptionPresetRequest */
        readonly SaveCaptionPresetRequest: {
            /** @description Shown to the user. */
            readonly name: components["schemas"]["StoredName"];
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
            /** @description How the user wants the term written. */
            readonly preferred: components["schemas"]["StoredText"];
            /**
             * Variants
             * @description Ways the speech recognizer hears the term (`پر پیکس`); repeats and empty ones are dropped.
             */
            readonly variants?: readonly components["schemas"]["StoredText"][];
        };
        /**
         * SaveStudioSettingsRequest
         * @description Only the sections sent are replaced. `brand: null` removes the brand.
         */
        readonly SaveStudioSettingsRequest: {
            readonly brand?: components["schemas"]["JsonObject-Input"] | null;
            readonly preferences?: components["schemas"]["JsonObject-Input"] | null;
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
        readonly StoredName: components["schemas"]["StoredText"];
        readonly StoredText: string;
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
        /** StudioSettingsResponse */
        readonly StudioSettingsResponse: {
            readonly brand: components["schemas"]["JsonObject-Output"] | null;
            readonly preferences: components["schemas"]["JsonObject-Output"];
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
        /**
         * SubscriptionKind
         * @description The product a subscription is for; a user holds at most one live subscription of each kind.
         *
         *     `core` is the content-generation plan (images and videos, the wallet gift). `caption` is the monthly,
         *     renewable subtitle plan: it is bought and renewed on its own, so neither can replace the other.
         * @enum {string}
         */
        readonly SubscriptionKind: "core" | "caption";
        /** SubscriptionPlanListResponse */
        readonly SubscriptionPlanListResponse: {
            /** Items */
            readonly items: readonly components["schemas"]["SubscriptionPlanResponse"][];
            /** Total Count */
            readonly total_count: number;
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
            readonly corrections?: readonly components["schemas"]["DictionaryPairRequest"][] | null;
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
        /**
         * SupportedCurrency
         * @enum {string}
         */
        readonly SupportedCurrency: "IRR";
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
        /** TopupTierSchema */
        readonly TopupTierSchema: {
            /** From Amount Usdmicro */
            readonly from_amount_usdmicro: number;
            /** Discount Percent */
            readonly discount_percent: number;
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
             * @description How many they started in the last 24 hours; a failed attempt does not count.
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
             * User Setting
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
            /** User Setting */
            readonly user_setting?: {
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
            /** User Setting */
            readonly user_setting?: {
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
        readonly WalletOperationSourceEnum: "admin" | "ai_gateway_request" | "ai_task_message" | "llm_gateway_request" | "subscription";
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
        /**
         * WordState
         * @enum {string}
         */
        readonly WordState: "upcoming" | "active" | "spoken";
        /**
         * AiRegistryModelDetail
         * @description Full detail of a registered AI model including execution modes and input schema.
         */
        readonly perpix_core_api__modules__ai_registry__presentation__schemas__AiRegistryModelDetail: {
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
            /** @description Per-1M-token customer rates (usdmicro) of the highest-priority active LLM provider. */
            readonly customer_pricing?: components["schemas"]["AiRegistryLlmTokenRates"] | null;
            /** @description Model-level vendor official per-1M-token rates (usdmicro), used to show savings. */
            readonly official_pricing?: components["schemas"]["AiRegistryLlmTokenRates"] | null;
            /**
             * Modes
             * @description The model's modes by name, each with the parameters it accepts.
             */
            readonly modes: {
                readonly [key: string]: components["schemas"]["AiRegistryModeResponse"];
            };
            /**
             * Canonical Ui Schema
             * @description JSON Schema specifying accepted input parameters and UI constraints for this model.
             */
            readonly canonical_ui_schema: {
                readonly [key: string]: unknown;
            };
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type SchemaAccessTokenResponse = components['schemas']['AccessTokenResponse'];
export type SchemaAiRegistryLlmTokenRates = components['schemas']['AiRegistryLlmTokenRates'];
export type SchemaAiRegistryLlmTokenTier = components['schemas']['AiRegistryLlmTokenTier'];
export type SchemaAiRegistryModeResponse = components['schemas']['AiRegistryModeResponse'];
export type SchemaAiRegistryModelOwnerEnum = components['schemas']['AiRegistryModelOwnerEnum'];
export type SchemaAiRegistryModelSummary = components['schemas']['AiRegistryModelSummary'];
export type SchemaAiRegistryModelSupportedTypesEnum = components['schemas']['AiRegistryModelSupportedTypesEnum'];
export type SchemaAiTaskListResponse = components['schemas']['AiTaskListResponse'];
export type SchemaAiTaskMessageError = components['schemas']['AiTaskMessageError'];
export type SchemaAiTaskMessageResponse = components['schemas']['AiTaskMessageResponse'];
export type SchemaAiTaskMessageStatusEnum = components['schemas']['AiTaskMessageStatusEnum'];
export type SchemaAiTaskResponse = components['schemas']['AiTaskResponse'];
export type SchemaAiTaskRuleEnum = components['schemas']['AiTaskRuleEnum'];
export type SchemaAiTaskTypeEnum = components['schemas']['AiTaskTypeEnum'];
export type SchemaAnimator = components['schemas']['Animator'];
export type SchemaApiTokenListResponse = components['schemas']['ApiTokenListResponse'];
export type SchemaApiTokenResponse = components['schemas']['ApiTokenResponse'];
export type SchemaApplicationErrorCode = components['schemas']['ApplicationErrorCode'];
export type SchemaApplicationErrorResponse = components['schemas']['ApplicationErrorResponse'];
export type SchemaAuthStartRequest = components['schemas']['AuthStartRequest'];
export type SchemaAuthStartResponse = components['schemas']['AuthStartResponse'];
export type SchemaBase = components['schemas']['Base'];
export type SchemaBodyFileManagerReplaceFile = components['schemas']['Body_file_manager_replace_file'];
export type SchemaBodyFileManagerSimpleUpload = components['schemas']['Body_file_manager_simple_upload'];
export type SchemaBodyStudioStudioSimpleUpload = components['schemas']['Body_studio_studio_simple_upload'];
export type SchemaBox = components['schemas']['Box'];
export type SchemaCaptionPresetResponse = components['schemas']['CaptionPresetResponse'];
export type SchemaCaptionTemplateInput = components['schemas']['CaptionTemplate-Input'];
export type SchemaCaptionTemplateOutput = components['schemas']['CaptionTemplate-Output'];
export type SchemaChallengeResponse = components['schemas']['ChallengeResponse'];
export type SchemaCleanWordsRequest = components['schemas']['CleanWordsRequest'];
export type SchemaCleanWordsResponse = components['schemas']['CleanWordsResponse'];
export type SchemaCopyCaptionPresetRequest = components['schemas']['CopyCaptionPresetRequest'];
export type SchemaCreateApiTokenRequest = components['schemas']['CreateApiTokenRequest'];
export type SchemaCreateDesignRequest = components['schemas']['CreateDesignRequest'];
export type SchemaCreatedApiTokenResponse = components['schemas']['CreatedApiTokenResponse'];
export type SchemaCsrfResponse = components['schemas']['CsrfResponse'];
export type SchemaCurrencyUnitEnum = components['schemas']['CurrencyUnitEnum'];
export type SchemaDecoration = components['schemas']['Decoration'];
export type SchemaDecorationSelect = components['schemas']['DecorationSelect'];
export type SchemaDesignListResponse = components['schemas']['DesignListResponse'];
export type SchemaDesignResponse = components['schemas']['DesignResponse'];
export type SchemaDesignSummaryResponse = components['schemas']['DesignSummaryResponse'];
export type SchemaDictionaryPairRequest = components['schemas']['DictionaryPairRequest'];
export type SchemaDictionaryResponse = components['schemas']['DictionaryResponse'];
export type SchemaDictionaryTermResponse = components['schemas']['DictionaryTermResponse'];
export type SchemaEmoji = components['schemas']['Emoji'];
export type SchemaEstimateTaskCostRequest = components['schemas']['EstimateTaskCostRequest'];
export type SchemaEstimateTaskCostResponse = components['schemas']['EstimateTaskCostResponse'];
export type SchemaFileManagerMediaMetadataResponse = components['schemas']['FileManagerMediaMetadataResponse'];
export type SchemaFileManagerMultipartCompleteRequest = components['schemas']['FileManagerMultipartCompleteRequest'];
export type SchemaFileManagerMultipartCompletedPart = components['schemas']['FileManagerMultipartCompletedPart'];
export type SchemaFileManagerMultipartInitiateRequest = components['schemas']['FileManagerMultipartInitiateRequest'];
export type SchemaFileManagerMultipartInitiateResponse = components['schemas']['FileManagerMultipartInitiateResponse'];
export type SchemaFileManagerMultipartPresignPartRequest = components['schemas']['FileManagerMultipartPresignPartRequest'];
export type SchemaFileManagerMultipartPresignPartResponse = components['schemas']['FileManagerMultipartPresignPartResponse'];
export type SchemaFileManagerPresignedUrlsListResponse = components['schemas']['FileManagerPresignedUrlsListResponse'];
export type SchemaFileManagerPresignedUrlsRequest = components['schemas']['FileManagerPresignedUrlsRequest'];
export type SchemaFileManagerPresignedUrlsResponse = components['schemas']['FileManagerPresignedUrlsResponse'];
export type SchemaFileManagerUploadFileResponse = components['schemas']['FileManagerUploadFileResponse'];
export type SchemaFileManagerUserFilesResponse = components['schemas']['FileManagerUserFilesResponse'];
export type SchemaFill = components['schemas']['Fill'];
export type SchemaFont = components['schemas']['Font'];
export type SchemaGenerateTaskRequest = components['schemas']['GenerateTaskRequest'];
export type SchemaGenerationFailureActionEnum = components['schemas']['GenerationFailureActionEnum'];
export type SchemaGenerationFailureReasonEnum = components['schemas']['GenerationFailureReasonEnum'];
export type SchemaGetWalletResponse = components['schemas']['GetWalletResponse'];
export type SchemaGetWalletTransactionsResponse = components['schemas']['GetWalletTransactionsResponse'];
export type SchemaGradient = components['schemas']['Gradient'];
export type SchemaHttpValidationError = components['schemas']['HTTPValidationError'];
export type SchemaHighlightDensity = components['schemas']['HighlightDensity'];
export type SchemaHighlightWordRequest = components['schemas']['HighlightWordRequest'];
export type SchemaHighlightWordsRequest = components['schemas']['HighlightWordsRequest'];
export type SchemaHighlightWordsResponse = components['schemas']['HighlightWordsResponse'];
export type SchemaImportDictionaryRequest = components['schemas']['ImportDictionaryRequest'];
export type SchemaImportedPairRequest = components['schemas']['ImportedPairRequest'];
export type SchemaJitter = components['schemas']['Jitter'];
export type SchemaJsonArrayInput = components['schemas']['JsonArray-Input'];
export type SchemaJsonArrayOutput = components['schemas']['JsonArray-Output'];
export type SchemaJsonObjectInput = components['schemas']['JsonObject-Input'];
export type SchemaJsonObjectOutput = components['schemas']['JsonObject-Output'];
export type SchemaJsonValueInput = components['schemas']['JsonValue-Input'];
export type SchemaJsonValueOutput = components['schemas']['JsonValue-Output'];
export type SchemaLayout = components['schemas']['Layout'];
export type SchemaLlmKeyUsageSchema = components['schemas']['LlmKeyUsageSchema'];
export type SchemaLlmProtocolEnum = components['schemas']['LlmProtocolEnum'];
export type SchemaLlmPublicModelResponse = components['schemas']['LlmPublicModelResponse'];
export type SchemaLlmRefusalReasonEnum = components['schemas']['LlmRefusalReasonEnum'];
export type SchemaLlmRequestLogListResponse = components['schemas']['LlmRequestLogListResponse'];
export type SchemaLlmRequestLogResponse = components['schemas']['LlmRequestLogResponse'];
export type SchemaLlmRequestStatusEnum = components['schemas']['LlmRequestStatusEnum'];
export type SchemaLlmUserDailyUsagePointResponse = components['schemas']['LlmUserDailyUsagePointResponse'];
export type SchemaLlmUserDailyUsageResponse = components['schemas']['LlmUserDailyUsageResponse'];
export type SchemaLlmUserKeyUsageResponse = components['schemas']['LlmUserKeyUsageResponse'];
export type SchemaLlmUserModelUsageResponse = components['schemas']['LlmUserModelUsageResponse'];
export type SchemaLlmUserRefusalResponse = components['schemas']['LlmUserRefusalResponse'];
export type SchemaLoginRequest = components['schemas']['LoginRequest'];
export type SchemaMachineScope = components['schemas']['MachineScope'];
export type SchemaPasswordChangeRequest = components['schemas']['PasswordChangeRequest'];
export type SchemaPasswordResetChallengeRequest = components['schemas']['PasswordResetChallengeRequest'];
export type SchemaPasswordResetRequest = components['schemas']['PasswordResetRequest'];
export type SchemaPasswordStepResponse = components['schemas']['PasswordStepResponse'];
export type SchemaPaymentDetailsResponse = components['schemas']['PaymentDetailsResponse'];
export type SchemaPaymentExecutionStatus = components['schemas']['PaymentExecutionStatus'];
export type SchemaPaymentFinancialStatus = components['schemas']['PaymentFinancialStatus'];
export type SchemaPaymentFulfillmentStatus = components['schemas']['PaymentFulfillmentStatus'];
export type SchemaPaymentHistoryItemResponse = components['schemas']['PaymentHistoryItemResponse'];
export type SchemaPaymentListResponse = components['schemas']['PaymentListResponse'];
export type SchemaPaymentResponse = components['schemas']['PaymentResponse'];
export type SchemaPlanSettings = components['schemas']['PlanSettings'];
export type SchemaPublicExchangeRateResponse = components['schemas']['PublicExchangeRateResponse'];
export type SchemaRawWordRequest = components['schemas']['RawWordRequest'];
export type SchemaRegistrationChallengeRequest = components['schemas']['RegistrationChallengeRequest'];
export type SchemaRegistrationRequest = components['schemas']['RegistrationRequest'];
export type SchemaRegistrationStepResponse = components['schemas']['RegistrationStepResponse'];
export type SchemaRenameDesignRequest = components['schemas']['RenameDesignRequest'];
export type SchemaRequestTranscriptRequest = components['schemas']['RequestTranscriptRequest'];
export type SchemaRetimeWordsRequest = components['schemas']['RetimeWordsRequest'];
export type SchemaRetimeWordsResponse = components['schemas']['RetimeWordsResponse'];
export type SchemaRoleRule = components['schemas']['RoleRule'];
export type SchemaRoleStyleInput = components['schemas']['RoleStyle-Input'];
export type SchemaRoleStyleOutput = components['schemas']['RoleStyle-Output'];
export type SchemaSaveCaptionPresetRequest = components['schemas']['SaveCaptionPresetRequest'];
export type SchemaSaveDesignRequest = components['schemas']['SaveDesignRequest'];
export type SchemaSaveDictionaryTermRequest = components['schemas']['SaveDictionaryTermRequest'];
export type SchemaSaveStudioSettingsRequest = components['schemas']['SaveStudioSettingsRequest'];
export type SchemaSelector = components['schemas']['Selector'];
export type SchemaShadow = components['schemas']['Shadow'];
export type SchemaStateStyleInput = components['schemas']['StateStyle-Input'];
export type SchemaStatesInput = components['schemas']['States-Input'];
export type SchemaStatesOutput = components['schemas']['States-Output'];
export type SchemaStoredName = components['schemas']['StoredName'];
export type SchemaStoredText = components['schemas']['StoredText'];
export type SchemaStroke = components['schemas']['Stroke'];
export type SchemaStudioPlanSettings = components['schemas']['StudioPlanSettings'];
export type SchemaStudioSettingsResponse = components['schemas']['StudioSettingsResponse'];
export type SchemaStudioTranscriptLanguage = components['schemas']['StudioTranscriptLanguage'];
export type SchemaStudioTranscriptQuotaStatus = components['schemas']['StudioTranscriptQuotaStatus'];
export type SchemaStudioTranscriptStatus = components['schemas']['StudioTranscriptStatus'];
export type SchemaSubscriptionKind = components['schemas']['SubscriptionKind'];
export type SchemaSubscriptionPlanListResponse = components['schemas']['SubscriptionPlanListResponse'];
export type SchemaSubscriptionPlanResponse = components['schemas']['SubscriptionPlanResponse'];
export type SchemaSubscriptionPurchaseRequest = components['schemas']['SubscriptionPurchaseRequest'];
export type SchemaSubtitleFilesRequest = components['schemas']['SubtitleFilesRequest'];
export type SchemaSubtitleFilesResponse = components['schemas']['SubtitleFilesResponse'];
export type SchemaSuggestTermsRequest = components['schemas']['SuggestTermsRequest'];
export type SchemaSupportedCurrency = components['schemas']['SupportedCurrency'];
export type SchemaTermSuggestionResponse = components['schemas']['TermSuggestionResponse'];
export type SchemaTermSuggestionsResponse = components['schemas']['TermSuggestionsResponse'];
export type SchemaText = components['schemas']['Text'];
export type SchemaTimedWordRequest = components['schemas']['TimedWordRequest'];
export type SchemaTimedWordResponse = components['schemas']['TimedWordResponse'];
export type SchemaTokenRatesSchema = components['schemas']['TokenRatesSchema'];
export type SchemaTokenTierSchema = components['schemas']['TokenTierSchema'];
export type SchemaTopupNextTierResponse = components['schemas']['TopupNextTierResponse'];
export type SchemaTopupPolicyResponse = components['schemas']['TopupPolicyResponse'];
export type SchemaTopupQuoteResponse = components['schemas']['TopupQuoteResponse'];
export type SchemaTopupTierSchema = components['schemas']['TopupTierSchema'];
export type SchemaTranscriptExportFormat = components['schemas']['TranscriptExportFormat'];
export type SchemaTranscriptListResponse = components['schemas']['TranscriptListResponse'];
export type SchemaTranscriptQuotaResponse = components['schemas']['TranscriptQuotaResponse'];
export type SchemaTranscriptResponse = components['schemas']['TranscriptResponse'];
export type SchemaTranscriptSummaryResponse = components['schemas']['TranscriptSummaryResponse'];
export type SchemaTranscriptWordResponse = components['schemas']['TranscriptWordResponse'];
export type SchemaUpdateApiTokenRequest = components['schemas']['UpdateApiTokenRequest'];
export type SchemaUserCaptionPresetsResponse = components['schemas']['UserCaptionPresetsResponse'];
export type SchemaUserChargeWalletRequest = components['schemas']['UserChargeWalletRequest'];
export type SchemaUserEditInfoRequest = components['schemas']['UserEditInfoRequest'];
export type SchemaUserEditInfoResponse = components['schemas']['UserEditInfoResponse'];
export type SchemaUserGetInfoResponse = components['schemas']['UserGetInfoResponse'];
export type SchemaUserSubscriptionResponse = components['schemas']['UserSubscriptionResponse'];
export type SchemaValidationError = components['schemas']['ValidationError'];
export type SchemaWalletOperationSourceEnum = components['schemas']['WalletOperationSourceEnum'];
export type SchemaWalletTransactionResponse = components['schemas']['WalletTransactionResponse'];
export type SchemaWalletTransactionTypeEnum = components['schemas']['WalletTransactionTypeEnum'];
export type SchemaWordEmojiResponse = components['schemas']['WordEmojiResponse'];
export type SchemaWordState = components['schemas']['WordState'];
export type SchemaPerpixCoreApiModulesAiRegistryPresentationSchemasAiRegistryModelDetail = components['schemas']['perpix_core_api__modules__ai_registry__presentation__schemas__AiRegistryModelDetail'];
export type $defs = Record<string, never>;
export interface operations {
    readonly user_get_info_legacy: {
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
                    readonly "application/json": components["schemas"]["UserGetInfoResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["UserGetInfoResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["UserEditInfoRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["UserEditInfoResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["UserEditInfoRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["UserEditInfoResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly user_get_subscription_plans: {
        readonly parameters: {
            readonly query?: {
                readonly kind?: components["schemas"]["SubscriptionKind"];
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
                    readonly "application/json": components["schemas"]["SubscriptionPlanListResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly user_get_active_subscription: {
        readonly parameters: {
            readonly query?: {
                readonly kind?: components["schemas"]["SubscriptionKind"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["SubscriptionPurchaseRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 201: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["PaymentResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly studio_list_designs: {
        readonly parameters: {
            readonly query?: {
                readonly limit?: number;
                readonly offset?: number;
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
                    readonly "application/json": components["schemas"]["DesignListResponse"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["CreateDesignRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["DesignResponse"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["DesignResponse"];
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
            /** @description Validation Error */
            readonly 422: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["SaveDesignRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["DesignResponse"];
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
            /** @description Unprocessable Content */
            readonly 422: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["RenameDesignRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["DesignSummaryResponse"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly studio_list_transcripts: {
        readonly parameters: {
            readonly query: {
                readonly file_uuid: readonly string[];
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
                    readonly "application/json": components["schemas"]["TranscriptListResponse"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["RequestTranscriptRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["TranscriptResponse"];
                };
            };
            /** @description Payment Required */
            readonly 402: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Unprocessable Content */
            readonly 422: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Too Many Requests */
            readonly 429: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["TranscriptQuotaResponse"];
                };
            };
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["TranscriptResponse"];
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
            /** @description Validation Error */
            readonly 422: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly export_format: components["schemas"]["TranscriptExportFormat"];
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
                    readonly "text/vtt": unknown;
                    readonly "application/x-subrip": unknown;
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["UserCaptionPresetsResponse"];
                };
            };
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["SaveCaptionPresetRequest"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["CopyCaptionPresetRequest"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["SaveCaptionPresetRequest"];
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
            /** @description Validation Error */
            readonly 422: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["StudioSettingsResponse"];
                };
            };
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["SaveStudioSettingsRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["StudioSettingsResponse"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["DictionaryResponse"];
                };
            };
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["SaveDictionaryTermRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["DictionaryTermResponse"];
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
            /** @description Unprocessable Content */
            readonly 422: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["ImportDictionaryRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["DictionaryResponse"];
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
            /** @description Unprocessable Content */
            readonly 422: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["SuggestTermsRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["TermSuggestionsResponse"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["SaveDictionaryTermRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["DictionaryTermResponse"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["RetimeWordsRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["RetimeWordsResponse"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["HighlightWordsRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["HighlightWordsResponse"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["CleanWordsRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["CleanWordsResponse"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["SubtitleFilesRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["SubtitleFilesResponse"];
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
            /** @description Upgrade Required */
            readonly 426: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly studio_studio_simple_upload: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody?: {
            readonly content: {
                readonly "multipart/form-data": components["schemas"]["Body_studio_studio_simple_upload"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileManagerUploadFileResponse"];
                };
            };
            /** @description Request Timeout */
            readonly 408: {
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
            /** @description Content Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
            /** @description Service Unavailable */
            readonly 503: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly studio_studio_initiate_upload: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: {
                readonly "Idempotency-Key"?: string | null;
            };
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["FileManagerMultipartInitiateRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileManagerMultipartInitiateResponse"];
                };
            };
            /** @description Request Timeout */
            readonly 408: {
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
            /** @description Content Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
            /** @description Service Unavailable */
            readonly 503: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly studio_studio_presign_part: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["FileManagerMultipartPresignPartRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileManagerMultipartPresignPartResponse"];
                };
            };
            /** @description Request Timeout */
            readonly 408: {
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
            /** @description Content Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
            /** @description Service Unavailable */
            readonly 503: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly studio_studio_complete_upload: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["FileManagerMultipartCompleteRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileManagerUploadFileResponse"];
                };
            };
            /** @description Request Timeout */
            readonly 408: {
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
            /** @description Content Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
            /** @description Service Unavailable */
            readonly 503: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["UserChargeWalletRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 201: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["PaymentResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["TopupPolicyResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["TopupQuoteResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["GetWalletResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["GetWalletResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly wallet_get_wallet_transactions: {
        readonly parameters: {
            readonly query?: {
                readonly type?: components["schemas"]["WalletTransactionTypeEnum"] | null;
                readonly source?: components["schemas"]["WalletOperationSourceEnum"] | null;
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["PublicExchangeRateResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly payment_events_stream_payment_events: {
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
                content?: never;
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly payment_intents_get_payment_intents: {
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
                    readonly "application/json": components["schemas"]["PaymentListResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly payment_intents_retry_payment: {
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
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["PaymentResponse"];
                };
            };
            /** @description Successful Response */
            readonly 201: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["PaymentResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly payment_intents_get_payment_intent: {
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["PaymentResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly payment_intents_get_payment_details: {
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["PaymentDetailsResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly payment_executions_get_payment_execution: {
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["PaymentResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly payment_return_payment_return: {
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
            /** @description Successful Response */
            readonly 303: {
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly readiness_readiness: {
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
                    readonly "application/json": {
                        readonly [key: string]: string;
                    };
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
        readonly requestBody?: {
            readonly content: {
                readonly "multipart/form-data": components["schemas"]["Body_file_manager_simple_upload"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileManagerUploadFileResponse"];
                };
            };
            /** @description Request Timeout */
            readonly 408: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Content Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
            /** @description Service Unavailable */
            readonly 503: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly file_manager_list_user_files: {
        readonly parameters: {
            readonly query?: {
                /** @description Filter by content types (optional) */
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileManagerUserFilesResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["FileManagerPresignedUrlsRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileManagerPresignedUrlsListResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
        readonly requestBody?: {
            readonly content: {
                readonly "multipart/form-data": components["schemas"]["Body_file_manager_replace_file"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileManagerUploadFileResponse"];
                };
            };
            /** @description Bad Request */
            readonly 400: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Content Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
            /** @description Service Unavailable */
            readonly 503: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileManagerUploadFileResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly file_manager_initiate_multipart_upload: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: {
                readonly "Idempotency-Key"?: string | null;
            };
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["FileManagerMultipartInitiateRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileManagerMultipartInitiateResponse"];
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
            /** @description Content Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
            /** @description Service Unavailable */
            readonly 503: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["FileManagerMultipartPresignPartRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileManagerMultipartPresignPartResponse"];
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
            /** @description Content Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
            /** @description Service Unavailable */
            readonly 503: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["FileManagerMultipartCompleteRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["FileManagerUploadFileResponse"];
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
            /** @description Content Too Large */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            readonly 415: {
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
            /** @description Service Unavailable */
            readonly 503: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly ai_task_generate_task: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: {
                readonly "Idempotency-Key"?: string | null;
            };
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody: {
            readonly content: {
                readonly "application/json": components["schemas"]["GenerateTaskRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["AiTaskResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
                readonly "application/json": components["schemas"]["EstimateTaskCostRequest"];
            };
        };
        readonly responses: {
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["EstimateTaskCostResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly ai_task_get_tasks_list_legacy: {
        readonly parameters: {
            readonly query?: {
                readonly offset?: number;
                readonly limit?: number;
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
                    readonly "application/json": components["schemas"]["AiTaskListResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly ai_task_get_tasks_list: {
        readonly parameters: {
            readonly query?: {
                readonly offset?: number;
                readonly limit?: number;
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
                    readonly "application/json": components["schemas"]["AiTaskListResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["AiTaskResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly ai_registry_list_models: {
        readonly parameters: {
            readonly query?: {
                readonly supported_inputs?: readonly components["schemas"]["AiRegistryModelSupportedTypesEnum"][] | null;
                readonly supported_outputs?: readonly components["schemas"]["AiRegistryModelSupportedTypesEnum"][] | null;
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
                    readonly "application/json": readonly components["schemas"]["AiRegistryModelSummary"][];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["perpix_core_api__modules__ai_registry__presentation__schemas__AiRegistryModelDetail"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": readonly components["schemas"]["LlmKeyUsageSchema"][];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
            /** @description Successful Response */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": readonly components["schemas"]["LlmPublicModelResponse"][];
                };
            };
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly llm_gateway_requests: {
        readonly parameters: {
            readonly query?: {
                readonly token_uuid?: string | null;
                readonly status?: components["schemas"]["LlmRequestStatusEnum"] | null;
                readonly generation_uuid?: string | null;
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
                    readonly "application/json": components["schemas"]["LlmRequestLogListResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly llm_gateway_usage_daily: {
        readonly parameters: {
            readonly query?: {
                readonly days?: number;
                readonly token_uuid?: string | null;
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
                    readonly "application/json": components["schemas"]["LlmUserDailyUsageResponse"];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
                };
            };
        };
    };
    readonly llm_gateway_refusals: {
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
                    readonly "application/json": readonly components["schemas"]["LlmUserRefusalResponse"][];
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
            /** @description Application error */
            readonly default: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["ApplicationErrorResponse"];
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
export const aiRegistryModelOwnerEnumValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["AiRegistryModelOwnerEnum"]> = ["ALIBABA", "OPEN_AI", "GOOGLE", "BLACK_FOREST_LABS", "K_LING_AI", "BRIA", "BYTE_DANCE", "HEYGEN", "IMAGINE_ART", "LIGHT_TICKS", "MID_JOURNEY", "META", "MINI_MAX", "PIX_VERSE", "PRUNA_AI", "RUNWAY", "SOURCE_FUL", "VIDU", "IDEOGRAM", "X_AI", "ANTHROPIC", "DEEP_SEEK"];
export const aiRegistryModelSupportedTypesEnumValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["AiRegistryModelSupportedTypesEnum"]> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const aiTaskMessageStatusEnumValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["AiTaskMessageStatusEnum"]> = ["PENDING", "IN_PROGRESS", "SUCCESS", "FAILED"];
export const aiTaskRuleEnumValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["AiTaskRuleEnum"]> = ["SYSTEM", "USER", "ASSISTANT", "TOOL", "FUNCTION", "INLINE"];
export const aiTaskTypeEnumValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["AiTaskTypeEnum"]> = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
export const animatorTriggerValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Animator"]["trigger"]> = ["enter", "exit", "active", "loop"];
export const animatorFromValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Animator"]["from"]> = ["page", "word"];
export const animatorEaseValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Animator"]["ease"]> = ["linear", "power2.out", "power3.out", "power2.inOut", "back.out", "bounce.out", "elastic.out", "expo.out", "sine.inOut"];
export const animatorAfterValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Animator"]["after"]> = ["revert", "keep"];
export const applicationErrorCodeValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["ApplicationErrorCode"]> = [900, 901, 902, 999, 1000, 1100, 1103, 1104, 1106, 1107, 1108, 1109, 1200, 1201, 1202, 1203, 1204, 1205, 1206, 1300, 1301, 1302, 1303, 1304, 1305, 1306, 1307, 1308, 1309, 1310, 1400, 1401, 1402, 1500, 1501, 1502, 1503, 1504, 1505, 1506, 1507, 1600, 1601, 1602, 1603, 1604, 1605, 1700, 1701, 1702, 1800, 1801, 1802, 1803, 1804, 1805, 1806, 1807, 1808, 1810, 1811, 1812, 1813, 1814, 1815, 1816, 1900, 1901, 1904, 1906, 1907, 1908, 1909, 1910, 1911, 1912, 1913, 1914, 1915, 1916];
export const currencyUnitEnumValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["CurrencyUnitEnum"]> = ["USD", "IRR", "USDMICRO"];
export const decorationKindValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Decoration"]["kind"]> = ["pill", "underline", "marker", "wipe", "frame", "strike", "squiggle", "circle", "sparkle", "shine", "progress"];
export const decorationRevealValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Decoration"]["reveal"]> = ["fade", "sweep"];
export const fileManagerMediaMetadataResponseKindValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["FileManagerMediaMetadataResponse"]["kind"]> = ["image", "video", "audio"];
export const generationFailureActionEnumValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["GenerationFailureActionEnum"]> = ["MODIFY_INPUT", "RETRY_LATER", "RETRY_NOW", "CONTACT_SUPPORT"];
export const generationFailureReasonEnumValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["GenerationFailureReasonEnum"]> = ["CONTENT_POLICY", "INVALID_INPUT", "RATE_LIMITED", "PROVIDER_UNAVAILABLE", "PROVIDER_TIMEOUT", "PROVIDER_OUT_OF_CREDIT", "PROVIDER_AUTH_FAILED", "PLATFORM_CONFIGURATION", "PROVIDER_FAILED", "INTERNAL", "OPERATOR"];
export const highlightDensityValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["HighlightDensity"]> = ["low", "medium", "high"];
export const layoutAnchorValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Layout"]["anchor"]> = ["top", "middle", "bottom"];
export const layoutPagingValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Layout"]["paging"]> = ["word", "sentence", "auto"];
export const layoutSafeZoneValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Layout"]["safeZone"]> = ["none", "reels"];
export const llmProtocolEnumValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["LlmProtocolEnum"]> = ["openai_chat", "openai_responses", "anthropic_messages"];
export const llmRefusalReasonEnumValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["LlmRefusalReasonEnum"]> = ["insufficient_balance", "key_limit", "daily_limit", "monthly_limit", "rate_limit", "model_not_found", "unsupported_request", "unavailable"];
export const llmRequestStatusEnumValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["LlmRequestStatusEnum"]> = ["RESERVED", "SETTLED", "RELEASED"];
export const machineScopeValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["MachineScope"]> = ["ai_registry:read", "ai_task:read", "ai_task:write", "file_manager:read", "file_manager:write", "llm_gateway:write", "studio:read", "studio:write"];
export const passwordStepResponseNext_stepValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["PasswordStepResponse"]["next_step"]> = ["password"];
export const paymentExecutionStatusValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["PaymentExecutionStatus"]> = ["PENDING", "SUCCEEDED", "FAILED", "EXPIRED"];
export const paymentFinancialStatusValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["PaymentFinancialStatus"]> = ["PENDING", "SUCCEEDED", "CLOSED"];
export const paymentFulfillmentStatusValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["PaymentFulfillmentStatus"]> = ["NOT_READY", "PENDING", "SUCCEEDED", "NEEDS_REVIEW"];
export const registrationStepResponseNext_stepValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["RegistrationStepResponse"]["next_step"]> = ["registration"];
export const roleRuleWhenValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["RoleRule"]["when"]> = ["number", "longest", "last"];
export const selectorScopeValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Selector"]["scope"]> = ["page", "line", "word", "char"];
export const selectorPositionValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Selector"]["position"]> = ["any", "first", "last", "odd", "even"];
export const studioTranscriptLanguageValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["StudioTranscriptLanguage"]> = ["auto", "en", "fa"];
export const studioTranscriptQuotaStatusValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["StudioTranscriptQuotaStatus"]> = ["OK", "LOW", "LAST", "REACHED"];
export const studioTranscriptStatusValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["StudioTranscriptStatus"]> = ["PROCESSING", "COMPLETED", "FAILED"];
export const subscriptionKindValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["SubscriptionKind"]> = ["core", "caption"];
export const supportedCurrencyValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["SupportedCurrency"]> = ["IRR"];
export const textAlignValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["Text"]["align"]> = ["center", "left", "right"];
export const transcriptExportFormatValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["TranscriptExportFormat"]> = ["srt", "vtt"];
export const walletOperationSourceEnumValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["WalletOperationSourceEnum"]> = ["admin", "ai_gateway_request", "ai_task_message", "llm_gateway_request", "subscription"];
export const walletTransactionTypeEnumValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["WalletTransactionTypeEnum"]> = ["DEPOSIT", "WITHDRAW", "REFUND"];
export const wordStateValues: ReadonlyArray<FlattenedDeepRequired<components>["schemas"]["WordState"]> = ["upcoming", "active", "spoken"];


export const AiRegistryModelOwnerEnumMap = {
  "ALIBABA": "ALIBABA",
  "OPEN_AI": "OPEN_AI",
  "GOOGLE": "GOOGLE",
  "BLACK_FOREST_LABS": "BLACK_FOREST_LABS",
  "K_LING_AI": "K_LING_AI",
  "BRIA": "BRIA",
  "BYTE_DANCE": "BYTE_DANCE",
  "HEYGEN": "HEYGEN",
  "IMAGINE_ART": "IMAGINE_ART",
  "LIGHT_TICKS": "LIGHT_TICKS",
  "MID_JOURNEY": "MID_JOURNEY",
  "META": "META",
  "MINI_MAX": "MINI_MAX",
  "PIX_VERSE": "PIX_VERSE",
  "PRUNA_AI": "PRUNA_AI",
  "RUNWAY": "RUNWAY",
  "SOURCE_FUL": "SOURCE_FUL",
  "VIDU": "VIDU",
  "IDEOGRAM": "IDEOGRAM",
  "X_AI": "X_AI",
  "ANTHROPIC": "ANTHROPIC",
  "DEEP_SEEK": "DEEP_SEEK",
} as const;
export type AiRegistryModelOwnerEnumKey = keyof typeof AiRegistryModelOwnerEnumMap;
export type AiRegistryModelOwnerEnumValue = (typeof AiRegistryModelOwnerEnumMap)[AiRegistryModelOwnerEnumKey];

export const AiRegistryModelSupportedTypesEnumMap = {
  "TEXT": "TEXT",
  "IMAGE": "IMAGE",
  "AUDIO": "AUDIO",
  "VIDEO": "VIDEO",
} as const;
export type AiRegistryModelSupportedTypesEnumKey = keyof typeof AiRegistryModelSupportedTypesEnumMap;
export type AiRegistryModelSupportedTypesEnumValue = (typeof AiRegistryModelSupportedTypesEnumMap)[AiRegistryModelSupportedTypesEnumKey];

export const AiTaskMessageStatusEnumMap = {
  "PENDING": "PENDING",
  "IN_PROGRESS": "IN_PROGRESS",
  "SUCCESS": "SUCCESS",
  "FAILED": "FAILED",
} as const;
export type AiTaskMessageStatusEnumKey = keyof typeof AiTaskMessageStatusEnumMap;
export type AiTaskMessageStatusEnumValue = (typeof AiTaskMessageStatusEnumMap)[AiTaskMessageStatusEnumKey];

export const AiTaskRuleEnumMap = {
  "SYSTEM": "SYSTEM",
  "USER": "USER",
  "ASSISTANT": "ASSISTANT",
  "TOOL": "TOOL",
  "FUNCTION": "FUNCTION",
  "INLINE": "INLINE",
} as const;
export type AiTaskRuleEnumKey = keyof typeof AiTaskRuleEnumMap;
export type AiTaskRuleEnumValue = (typeof AiTaskRuleEnumMap)[AiTaskRuleEnumKey];

export const AiTaskTypeEnumMap = {
  "TEXT": "TEXT",
  "IMAGE": "IMAGE",
  "AUDIO": "AUDIO",
  "VIDEO": "VIDEO",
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
  1916: 1916,
} as const;
export type ApplicationErrorCodeKey = keyof typeof ApplicationErrorCodeMap;
export type ApplicationErrorCodeValue = (typeof ApplicationErrorCodeMap)[ApplicationErrorCodeKey];

export const CurrencyUnitEnumMap = {
  "USD": "USD",
  "IRR": "IRR",
  "USDMICRO": "USDMICRO",
} as const;
export type CurrencyUnitEnumKey = keyof typeof CurrencyUnitEnumMap;
export type CurrencyUnitEnumValue = (typeof CurrencyUnitEnumMap)[CurrencyUnitEnumKey];

export const GenerationFailureActionEnumMap = {
  "MODIFY_INPUT": "MODIFY_INPUT",
  "RETRY_LATER": "RETRY_LATER",
  "RETRY_NOW": "RETRY_NOW",
  "CONTACT_SUPPORT": "CONTACT_SUPPORT",
} as const;
export type GenerationFailureActionEnumKey = keyof typeof GenerationFailureActionEnumMap;
export type GenerationFailureActionEnumValue = (typeof GenerationFailureActionEnumMap)[GenerationFailureActionEnumKey];

export const GenerationFailureReasonEnumMap = {
  "CONTENT_POLICY": "CONTENT_POLICY",
  "INVALID_INPUT": "INVALID_INPUT",
  "RATE_LIMITED": "RATE_LIMITED",
  "PROVIDER_UNAVAILABLE": "PROVIDER_UNAVAILABLE",
  "PROVIDER_TIMEOUT": "PROVIDER_TIMEOUT",
  "PROVIDER_OUT_OF_CREDIT": "PROVIDER_OUT_OF_CREDIT",
  "PROVIDER_AUTH_FAILED": "PROVIDER_AUTH_FAILED",
  "PLATFORM_CONFIGURATION": "PLATFORM_CONFIGURATION",
  "PROVIDER_FAILED": "PROVIDER_FAILED",
  "INTERNAL": "INTERNAL",
  "OPERATOR": "OPERATOR",
} as const;
export type GenerationFailureReasonEnumKey = keyof typeof GenerationFailureReasonEnumMap;
export type GenerationFailureReasonEnumValue = (typeof GenerationFailureReasonEnumMap)[GenerationFailureReasonEnumKey];

export const HighlightDensityMap = {
  "low": "low",
  "medium": "medium",
  "high": "high",
} as const;
export type HighlightDensityKey = keyof typeof HighlightDensityMap;
export type HighlightDensityValue = (typeof HighlightDensityMap)[HighlightDensityKey];

export const LlmProtocolEnumMap = {
  "openai_chat": "openai_chat",
  "openai_responses": "openai_responses",
  "anthropic_messages": "anthropic_messages",
} as const;
export type LlmProtocolEnumKey = keyof typeof LlmProtocolEnumMap;
export type LlmProtocolEnumValue = (typeof LlmProtocolEnumMap)[LlmProtocolEnumKey];

export const LlmRefusalReasonEnumMap = {
  "insufficient_balance": "insufficient_balance",
  "key_limit": "key_limit",
  "daily_limit": "daily_limit",
  "monthly_limit": "monthly_limit",
  "rate_limit": "rate_limit",
  "model_not_found": "model_not_found",
  "unsupported_request": "unsupported_request",
  "unavailable": "unavailable",
} as const;
export type LlmRefusalReasonEnumKey = keyof typeof LlmRefusalReasonEnumMap;
export type LlmRefusalReasonEnumValue = (typeof LlmRefusalReasonEnumMap)[LlmRefusalReasonEnumKey];

export const LlmRequestStatusEnumMap = {
  "RESERVED": "RESERVED",
  "SETTLED": "SETTLED",
  "RELEASED": "RELEASED",
} as const;
export type LlmRequestStatusEnumKey = keyof typeof LlmRequestStatusEnumMap;
export type LlmRequestStatusEnumValue = (typeof LlmRequestStatusEnumMap)[LlmRequestStatusEnumKey];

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
  "PENDING": "PENDING",
  "SUCCEEDED": "SUCCEEDED",
  "FAILED": "FAILED",
  "EXPIRED": "EXPIRED",
} as const;
export type PaymentExecutionStatusKey = keyof typeof PaymentExecutionStatusMap;
export type PaymentExecutionStatusValue = (typeof PaymentExecutionStatusMap)[PaymentExecutionStatusKey];

export const PaymentFinancialStatusMap = {
  "PENDING": "PENDING",
  "SUCCEEDED": "SUCCEEDED",
  "CLOSED": "CLOSED",
} as const;
export type PaymentFinancialStatusKey = keyof typeof PaymentFinancialStatusMap;
export type PaymentFinancialStatusValue = (typeof PaymentFinancialStatusMap)[PaymentFinancialStatusKey];

export const PaymentFulfillmentStatusMap = {
  "NOT_READY": "NOT_READY",
  "PENDING": "PENDING",
  "SUCCEEDED": "SUCCEEDED",
  "NEEDS_REVIEW": "NEEDS_REVIEW",
} as const;
export type PaymentFulfillmentStatusKey = keyof typeof PaymentFulfillmentStatusMap;
export type PaymentFulfillmentStatusValue = (typeof PaymentFulfillmentStatusMap)[PaymentFulfillmentStatusKey];

export const StudioTranscriptLanguageMap = {
  "auto": "auto",
  "en": "en",
  "fa": "fa",
} as const;
export type StudioTranscriptLanguageKey = keyof typeof StudioTranscriptLanguageMap;
export type StudioTranscriptLanguageValue = (typeof StudioTranscriptLanguageMap)[StudioTranscriptLanguageKey];

export const StudioTranscriptQuotaStatusMap = {
  "OK": "OK",
  "LOW": "LOW",
  "LAST": "LAST",
  "REACHED": "REACHED",
} as const;
export type StudioTranscriptQuotaStatusKey = keyof typeof StudioTranscriptQuotaStatusMap;
export type StudioTranscriptQuotaStatusValue = (typeof StudioTranscriptQuotaStatusMap)[StudioTranscriptQuotaStatusKey];

export const StudioTranscriptStatusMap = {
  "PROCESSING": "PROCESSING",
  "COMPLETED": "COMPLETED",
  "FAILED": "FAILED",
} as const;
export type StudioTranscriptStatusKey = keyof typeof StudioTranscriptStatusMap;
export type StudioTranscriptStatusValue = (typeof StudioTranscriptStatusMap)[StudioTranscriptStatusKey];

export const SubscriptionKindMap = {
  "core": "core",
  "caption": "caption",
} as const;
export type SubscriptionKindKey = keyof typeof SubscriptionKindMap;
export type SubscriptionKindValue = (typeof SubscriptionKindMap)[SubscriptionKindKey];

export const SupportedCurrencyMap = {
  "IRR": "IRR",
} as const;
export type SupportedCurrencyKey = keyof typeof SupportedCurrencyMap;
export type SupportedCurrencyValue = (typeof SupportedCurrencyMap)[SupportedCurrencyKey];

export const TranscriptExportFormatMap = {
  "srt": "srt",
  "vtt": "vtt",
} as const;
export type TranscriptExportFormatKey = keyof typeof TranscriptExportFormatMap;
export type TranscriptExportFormatValue = (typeof TranscriptExportFormatMap)[TranscriptExportFormatKey];

export const WalletOperationSourceEnumMap = {
  "admin": "admin",
  "ai_gateway_request": "ai_gateway_request",
  "ai_task_message": "ai_task_message",
  "llm_gateway_request": "llm_gateway_request",
  "subscription": "subscription",
} as const;
export type WalletOperationSourceEnumKey = keyof typeof WalletOperationSourceEnumMap;
export type WalletOperationSourceEnumValue = (typeof WalletOperationSourceEnumMap)[WalletOperationSourceEnumKey];

export const WalletTransactionTypeEnumMap = {
  "DEPOSIT": "DEPOSIT",
  "WITHDRAW": "WITHDRAW",
  "REFUND": "REFUND",
} as const;
export type WalletTransactionTypeEnumKey = keyof typeof WalletTransactionTypeEnumMap;
export type WalletTransactionTypeEnumValue = (typeof WalletTransactionTypeEnumMap)[WalletTransactionTypeEnumKey];

export const WordStateMap = {
  "upcoming": "upcoming",
  "active": "active",
  "spoken": "spoken",
} as const;
export type WordStateKey = keyof typeof WordStateMap;
export type WordStateValue = (typeof WordStateMap)[WordStateKey];