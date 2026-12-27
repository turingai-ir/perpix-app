import { test as base, type Page, type Route } from "@playwright/test";
import { readFileSync } from "node:fs";

import { mockAuthenticatedSession } from "../support/auth-session";

const readJson = (name: string) =>
  JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const kling = readJson("./kling-video-config-schema.json");

export const IDS = {
  image: "a509b349-d43f-4065-9cf2-de444bf4aa2c",
  lockedImage: "b509b349-d43f-4065-9cf2-de444bf4aa2c",
  video: "2d1fcf14-a655-47c5-af08-3fa450dc99cc",
  task: "11111111-1111-4111-8111-111111111111",
  file: "22222222-2222-4222-8222-222222222222",
  reference: "33333333-3333-4333-8333-333333333333",
};

const imageProperties = {
  prompt: { type: "string", minLength: 3, maxLength: 3000 },
  aspect_ratio: {
    type: "string",
    enum: ["1:1", "16:9", "9:16", "4:5"],
    default: "1:1",
  },
  resolution: { type: "string", enum: ["1K", "2K", "4K"], default: "1K" },
  background: {
    type: "string",
    enum: ["auto", "opaque", "transparent"],
    default: "auto",
  },
  output_format: {
    type: "string",
    enum: ["JPEG", "PNG", "WEBP"],
    default: "JPEG",
  },
  negative_prompt: { type: "string", maxLength: 100, default: "" },
  guidance_scale: { type: "number", minimum: 1, maximum: 20, default: 7 },
};

function imageModel(uuid: string, name: string, displayName: string) {
  const mode = (value: string, extra = {}, required: string[] = []) => ({
    value,
    provider_uuid: "provider-1",
    config_schema: {
      type: "object",
      required: ["prompt", "aspect_ratio", ...required],
      additionalProperties: false,
      properties: { ...imageProperties, ...extra },
    },
  });
  const control = (field: string, widget: string) => ({
    type: "Control",
    scope: `#/properties/${field}`,
    label: field,
    options: { widget },
  });
  return {
    uuid,
    model_owner: "GOOGLE",
    name,
    display_name: displayName,
    description: "Local studio fixture",
    icon_url: null,
    tags: [],
    supported_inputs: ["TEXT", "IMAGE"],
    supported_outputs: ["IMAGE"],
    min_cost: 20_000,
    max_cost: 33_603,
    modes: {
      text_to_image: mode("text_to_image"),
      image_to_image: mode(
        "image_to_image",
        {
          reference_images: {
            type: "array",
            minItems: 1,
            maxItems: 4,
            items: { type: "string" },
          },
        },
        ["reference_images"],
      ),
    },
    canonical_ui_schema: {
      elements: [
        control("prompt", "textarea"),
        {
          type: "Control",
          scope: "#/properties/reference_images",
          label: "Reference images",
          options: {
            widget: "file-list",
            file: { type: "list", accept: ["image/png", "image/jpeg"] },
          },
        },
        ...["aspect_ratio", "resolution", "background", "output_format"].map(
          (field) => control(field, "select"),
        ),
        control("negative_prompt", "textarea"),
        control("guidance_scale", "slider"),
      ],
      selectors: [
        {
          field: "mod",
          label: "Mode",
          widget: "segmented",
          options: [
            { label: "Text to image", order: 1, value: "text_to_image" },
            { label: "Image to image", order: 2, value: "image_to_image" },
          ],
        },
      ],
    },
  };
}

const videoModes = {
  text_to_video: "متن به ویدیو",
  image_to_video: "عکس به ویدیو",
  motion_control: "کنترل حرکت",
};

function videoModel() {
  return {
    uuid: IDS.video,
    model_owner: "K_LING_AI",
    name: "KLINGAI_VIDEO_3_0_STANDARD",
    display_name: "Kling 3.0 Standard",
    description: "Local studio fixture",
    icon_url: null,
    tags: ["video"],
    supported_inputs: ["TEXT", "IMAGE", "VIDEO"],
    supported_outputs: ["VIDEO"],
    min_cost: 252_000,
    max_cost: 1_890_000,
    modes: Object.fromEntries(
      Object.keys(videoModes).map((value) => [
        value,
        {
          value,
          provider_uuid: "provider-2",
          config_schema: kling[1].RUNWARE.config_schema,
        },
      ]),
    ),
    canonical_ui_schema: {
      elements: kling[0].meta.uischema.elements,
      selectors: [
        {
          field: "mod",
          label: "حالت تولید",
          widget: "switch",
          required: true,
          options: Object.entries(videoModes).map(([value, label], index) => ({
            value,
            label,
            order: index + 1,
          })),
        },
      ],
    },
  };
}

type Media = "IMAGE" | "VIDEO";

export class StudioApi {
  balance = 5_000_000;
  estimate = 100_000;
  reserved: number | null = 150_000;
  /** Holds every generate answer until the test calls `release`. */
  holdGenerate = false;
  /** An application error code the next generate calls answer with. */
  generateError?: number;
  messages: unknown[] = [];
  readonly generated: Record<string, unknown>[] = [];
  readonly unexpected: string[] = [];
  private media: Media = "IMAGE";
  private held: Array<() => void> = [];
  readonly models = [
    imageModel(IDS.image, "OPEN_IMAGE", "Open image model"),
    imageModel(IDS.lockedImage, "LOCKED_IMAGE", "Locked image model"),
    videoModel(),
  ];

  /** A finished conversation, or one with the given last status. */
  setConversation(
    media: Media,
    config: Record<string, unknown> = {},
    status = "SUCCESS",
  ) {
    this.media = media;
    const output =
      media === "IMAGE"
        ? { images_generated: [IDS.file] }
        : { videos_generated: [IDS.file] };
    const base = {
      ai_model_uuid: media === "IMAGE" ? IDS.image : IDS.video,
      ai_model_config: {
        mode: media === "IMAGE" ? "text_to_image" : "text_to_video",
        prompt: "یک فنجان قهوه روی میز چوبی",
        aspect_ratio: "1:1",
        ...config,
      },
    };
    this.messages = [
      {
        ...base,
        uuid: "user-1",
        role: "USER",
        message: base.ai_model_config.prompt,
        task_status: "SUCCESS",
      },
      {
        ...base,
        uuid: "assistant-1",
        role: "ASSISTANT",
        message: null,
        task_status: status,
        ai_model_config:
          status === "SUCCESS"
            ? { ...base.ai_model_config, ...output }
            : base.ai_model_config,
      },
    ];
  }

  release() {
    this.holdGenerate = false;
    for (const resume of this.held.splice(0)) resume();
  }

  private task() {
    const now = new Date().toISOString();
    return {
      uuid: IDS.task,
      task_type: this.media,
      expire_date: new Date(Date.now() + 86_400_000).toISOString(),
      created_at: now,
      updated_at: now,
      messages: this.messages,
    };
  }

  private async answer(route: Route, method: string, path: string) {
    const request = route.request();
    const url = new URL(request.url());
    if (path === "/ai-task/generate" && method === "POST") {
      const body = request.postDataJSON();
      this.generated.push(body);
      if (this.holdGenerate)
        await new Promise<void>((resume) => this.held.push(resume));
      if (this.generateError) {
        return route.fulfill({
          status: 400,
          json: { status_code: this.generateError, detail: "fixture error" },
        });
      }
      const config = body.ai_model_config ?? body.config ?? {};
      this.setConversation(
        body.ai_model_uuid === IDS.video ? "VIDEO" : "IMAGE",
        config,
      );
      return route.fulfill({ json: this.task() });
    }
    if (path === "/ai-task/estimate" && method === "POST")
      return route.fulfill({
        json: {
          estimated_cost_usdmicro: this.estimate,
          reserved_cost_usdmicro: this.reserved,
        },
      });
    if (path === "/file-manager/files/presigned-urls") {
      const body = request.postDataJSON();
      const ids: string[] = body?.file_uuids ?? body?.files ?? [IDS.file];
      const url = "http://localhost:5173/android-chrome-512x512.png";
      return route.fulfill({
        json: {
          files: ids.map((id) => ({
            file_uuid: id,
            preview_url: url,
            download_url: url,
            expire_at: new Date(Date.now() + 3_600_000).toISOString(),
          })),
        },
      });
    }
    if (path === "/ai-task/events" || path === "/payment-events")
      return route.fulfill({
        contentType: "text/event-stream",
        body: "retry: 600000\n\n",
      });
    const outputs = url.searchParams.getAll("supported_outputs");
    const reads: Record<string, unknown> = {
      "/user/me": {
        phone_number: "+989120000000",
        name: null,
        email: null,
        is_verified: true,
        is_active: true,
        scopes: [],
        default_wallet_uuid: null,
        created_at: "2026-10-18T00:00:00Z",
        updated_at: "2026-10-18T00:00:00Z",
      },
      "/user/subscription/active": {
        uuid: null,
        is_default_plan: true,
        plan: {
          uuid: "plan-1",
          name: "free",
          display_name: "Free",
          description: null,
          is_default: true,
          scopes: ["ai_task:write"],
          allowed_models: ["OPEN_IMAGE", "KLINGAI_VIDEO_3_0_STANDARD"],
          price_usdmicro: 0,
          duration_days: 30,
          balance_gift_amount_usdmicro: null,
          meta: {},
        },
      },
      "/user/subscription/plans": [],
      "/wallet/topup-policy": {
        min_amount_usdmicro: 100_000,
        max_amount_usdmicro: 100_000_000,
        tiers: [],
      },
      "/wallet": { wallet_uuid: "wallet-1", balance_usdmicro: this.balance },
      "/ai-task": { items: [], has_next: false },
      [`/ai-task/${IDS.task}`]: this.task(),
      "/file-manager/user-files": {
        files: [
          {
            uuid: IDS.reference,
            file_name: "reference-test.png",
            file_size: 2048,
            content_type: "image/png",
            is_public: true,
          },
        ],
        has_next: false,
      },
      "/ai-registry/models": this.models.filter(
        (model) =>
          outputs.length === 0 ||
          model.supported_outputs.some((output) => outputs.includes(output)),
      ),
      ...Object.fromEntries(
        this.models.map((model) => [
          `/ai-registry/models/${model.uuid}`,
          model,
        ]),
      ),
    };
    if (method === "GET" && Object.hasOwn(reads, path))
      return route.fulfill({ json: reads[path] });
    this.unexpected.push(`${method} ${path}`);
    return route.fulfill({ status: 404, json: { detail: "not mocked" } });
  }

  async install(page: Page) {
    // Only files of the local app reach a server; everything else is answered here.
    await page.route("**/*", (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.pathname.includes("/envelope")) return route.abort();
      if (url.pathname.startsWith("/api/v1"))
        return this.answer(
          route,
          request.method(),
          url.pathname.replace("/api/v1", ""),
        );
      if (url.origin === "http://localhost:5173" && request.method() === "GET")
        return route.continue();
      return route.abort("blockedbyclient");
    });
    await mockAuthenticatedSession(page);
  }
}

export const test = base.extend<{ api: StudioApi }>({
  api: [
    async ({ page }, runFixture) => {
      const api = new StudioApi();
      await api.install(page);
      await runFixture(api);
    },
    { auto: true },
  ],
});

export { expect } from "@playwright/test";
