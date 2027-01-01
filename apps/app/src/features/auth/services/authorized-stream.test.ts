import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";

const mocks = vi.hoisted(() => ({
  token: vi.fn<() => Promise<string | null>>(),
  refresh: vi.fn<() => Promise<string>>(),
  status: vi.fn(() => "authenticated"),
  connect: vi.fn(),
}));
vi.mock("./session-manager", () => ({
  ensureAccessToken: mocks.token,
  refreshSession: mocks.refresh,
}));
vi.mock("./session-store", () => ({
  sessionStore: { getStatus: mocks.status },
}));
vi.mock("@microsoft/fetch-event-source", () => ({
  fetchEventSource: mocks.connect,
}));

import { runAuthorizedStream } from "./authorized-stream";

let page: AbortController;
beforeEach(() => {
  vi.useFakeTimers();
  vi.resetAllMocks();
  mocks.status.mockReturnValue("authenticated");
  page = new AbortController();
});
afterEach(() => vi.useRealTimers());

const run = () =>
  runAuthorizedStream({
    path: "/events",
    signal: page.signal,
    onEvent: vi.fn(),
  });

it("connects once the network is back, when no new token could be had without it", async () => {
  mocks.token.mockResolvedValueOnce(null).mockResolvedValue("token");
  mocks.connect.mockImplementation(async () => page.abort());
  const stream = run();
  await vi.advanceTimersByTimeAsync(1_000);
  await stream;
  expect(mocks.connect).toHaveBeenCalledOnce();
});

it("ends when the user is signed out", async () => {
  mocks.token.mockResolvedValue(null);
  mocks.status.mockReturnValue("anonymous");
  await run();
  expect(mocks.connect).not.toHaveBeenCalled();
});

it("tries again after a refresh that failed for want of a network", async () => {
  mocks.token.mockResolvedValue("token");
  mocks.refresh.mockResolvedValue("unavailable");
  mocks.connect
    .mockImplementationOnce(async (_url, { onopen }) =>
      onopen({ status: 401, ok: false }),
    )
    .mockImplementation(async () => page.abort());
  const stream = run();
  await vi.advanceTimersByTimeAsync(1_000);
  await stream;
  expect(mocks.connect).toHaveBeenCalledTimes(2);
});

it("does not connect when it was stopped while the token was read", async () => {
  let give: (token: string) => void = () => {};
  mocks.token.mockReturnValue(new Promise((resolve) => (give = resolve)));
  mocks.connect.mockImplementation(async () => {});
  const stream = run();
  page.abort();
  give("token");
  await stream;
  expect(mocks.connect).not.toHaveBeenCalled();
});
