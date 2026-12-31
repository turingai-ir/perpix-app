import { describe, expect, it } from "vite-plus/test";

import { createCustomFetch } from "./custom-fetch";
import { FetchHttpError, FetchTimeoutError } from "./fetch-errors";

const failing = async () => new Response("{}", { status: 500 });

describe("createCustomFetch", () => {
  it("reports a server error as a server error even when retrying it ran out the time", async () => {
    const customFetch = createCustomFetch(failing, {
      maxRetries: 5,
      retryDelayMs: 50,
      timeoutMs: 80,
    });

    const error = await customFetch("http://x.test/a").catch((e) => e);

    expect(error).toBeInstanceOf(FetchHttpError);
    expect(error).not.toBeInstanceOf(FetchTimeoutError);
    expect((error as FetchHttpError).response.status).toBe(500);
  });

  it("still reports a request that never answered as a timeout", async () => {
    const hanging = (_: unknown, init?: RequestInit) =>
      new Promise<Response>((_, reject) =>
        init?.signal?.addEventListener("abort", () =>
          reject(init.signal?.reason),
        ),
      );
    const customFetch = createCustomFetch(hanging as typeof fetch, {
      timeoutMs: 30,
    });

    const error = await customFetch("http://x.test/a").catch((e) => e);

    expect(error).toBeInstanceOf(FetchTimeoutError);
  });
});
