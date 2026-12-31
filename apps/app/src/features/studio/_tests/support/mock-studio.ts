import type { Page } from "@playwright/test";

import { mockAuthenticatedSession } from "../../../../../__tests__/support/auth-session";

export interface MockDesign {
  uuid: string;
  title: string;
  width: number;
  height: number;
  /** The document format the server has it in; 1 unless a test says otherwise. */
  schema_version?: number;
  /** ISO time the server removes the design. */
  expire_at?: string;
  /** What the server has saved; an empty design when left out. */
  document?: Record<string, unknown>;
  /** Goes up with every save; 1 unless a test says otherwise. */
  revision?: number;
}

const NOW = () => new Date().toISOString();

const summary = (design: MockDesign) => ({
  ...design,
  created_at: NOW(),
  updated_at: NOW(),
});

const full = (design: MockDesign) => ({
  ...summary(design),
  document: design.document ?? {},
  schema_version: design.schema_version ?? 1,
  revision: design.revision ?? 1,
});

export interface Failures {
  list?: number;
  delete?: number;
  save?: number;
  /** The list says there are more pages than it shows. */
  hasNext?: boolean;
}

/** A small in-memory studio v2 backend, so the screens can be driven end to end. */
export async function mockStudio(
  page: Page,
  initial: MockDesign[] = [],
  failures: Failures = {},
) {
  const designs = [...initial];
  const requests: Array<{ method: string; body: unknown }> = [];
  const saved: Array<{ document: Record<string, unknown>; revision: number }> =
    [];

  await mockAuthenticatedSession(page);
  await page.route("**/api/v1/user/me", (route) =>
    route.fulfill({
      json: {
        email: "test@example.com",
        phone_number: "+989123456789",
        name: null,
        is_verified: true,
        scopes: [],
        default_wallet_uuid: null,
        is_active: true,
        created_at: "2026-10-18T00:00:00Z",
        updated_at: "2026-10-18T00:00:00Z",
      },
    }),
  );
  for (const path of ["/api/v1/ai-task/events", "/api/v1/payment-events"]) {
    await page.route(`**${path}`, (route) =>
      route.fulfill({ contentType: "text/event-stream", body: "" }),
    );
  }
  await page.route("**/api/v1/studio/designs**", async (route) => {
    const request = route.request();
    const method = request.method();
    const { pathname } = new URL(request.url());
    const uuid = pathname.split("/").at(-1);
    const isCollection = pathname.endsWith("/studio/designs");
    const body = request.postDataJSON() as Omit<MockDesign, "uuid"> | null;
    if (method !== "PUT") requests.push({ method, body });

    if (isCollection && method === "GET") {
      if (failures.list) {
        failures.list -= 1;
        return route.fulfill({ status: 500, json: {} });
      }
      return route.fulfill({
        json: {
          items: designs.map(summary),
          has_next: failures.hasNext ?? false,
        },
      });
    }
    if (isCollection && method === "POST" && body) {
      const design = { uuid: `d-${designs.length + 1}`, ...body };
      designs.unshift(design);
      return route.fulfill({ json: full(design) });
    }
    const design = designs.find((item) => item.uuid === uuid);
    if (!design) return route.fulfill({ status: 404, json: {} });
    if (method === "GET") return route.fulfill({ json: full(design) });
    if (method === "PUT") {
      if (failures.save) {
        failures.save -= 1;
        return route.fulfill({ status: 500, json: {} });
      }
      const save = request.postDataJSON() as {
        document: Record<string, unknown>;
        schema_version: number;
        revision: number;
      };
      saved.push(save);
      design.document = save.document;
      design.schema_version = save.schema_version;
      design.revision = save.revision + 1;
      return route.fulfill({ json: full(design) });
    }
    if (method === "PATCH" && body) {
      design.title = body.title;
      return route.fulfill({ json: summary(design) });
    }
    if (failures.delete) {
      failures.delete -= 1;
      return route.fulfill({ status: 500, json: {} });
    }
    designs.splice(designs.indexOf(design), 1);
    return route.fulfill({ status: 204, body: "" });
  });

  return { designs, requests, saved };
}
