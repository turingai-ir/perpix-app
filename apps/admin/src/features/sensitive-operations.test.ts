import { beforeEach, describe, expect, test, vi } from "vite-plus/test";

import {
  chargeWallet,
  decidePayment,
} from "./finance/services/finance-service";
import { deleteBulkFiles } from "./files/services/file-service";
import { revokeUserSession } from "./security/services/security-service";
import {
  hardDeleteUser,
  revokeAllSessions,
} from "./users/services/users-service";
import { FetchHttpError } from "@/utils/custom-fetch/fetch-errors";

type Options = {
  params?: { path?: unknown; header?: Record<string, string> };
  body?: unknown;
};

const client = vi.hoisted(() => ({
  POST: vi.fn(),
  PUT: vi.fn(),
  DELETE: vi.fn(),
}));

vi.mock("@/services/api", () => ({ apiClient: client }));
vi.mock("@/services/api/client", () => ({ apiClient: client }));

const sent = (call: number): Options => client.POST.mock.calls[call][1];
const keyOf = (call: number) => sent(call).params?.header?.["Idempotency-Key"];

const refused = (status: number) =>
  new FetchHttpError(
    new Response(null, { status }),
    new Request("http://panel.test"),
  );

beforeEach(() => {
  for (const method of Object.values(client)) {
    method.mockReset();
    method.mockResolvedValue({ data: {} });
  }
});

describe("wallet charge", () => {
  const charge = { user_uuid: "user-1", amount_usdmicro: 5_000_000 };

  test("a charge tried again after a failure keeps its key", async () => {
    client.POST.mockRejectedValueOnce(new Error("the answer was lost"));
    await expect(chargeWallet("wallet-a", charge)).rejects.toThrow();
    await chargeWallet("wallet-a", { ...charge, reason: "second try" });
    expect(keyOf(1)).toBe(keyOf(0));
  });

  test("the next charge after a successful one has its own key", async () => {
    await chargeWallet("wallet-b", charge);
    await chargeWallet("wallet-b", charge);
    expect(keyOf(1)).not.toBe(keyOf(0));
  });

  test("another amount or wallet has its own key", async () => {
    client.POST.mockRejectedValue(new Error("the answer was lost"));
    await expect(chargeWallet("wallet-c", charge)).rejects.toThrow();
    await expect(
      chargeWallet("wallet-c", { ...charge, amount_usdmicro: 1 }),
    ).rejects.toThrow();
    await expect(chargeWallet("wallet-d", charge)).rejects.toThrow();
    expect(new Set([keyOf(0), keyOf(1), keyOf(2)]).size).toBe(3);
  });

  test("a charge the ledger already holds says so", async () => {
    client.POST.mockRejectedValueOnce(refused(409));
    await expect(chargeWallet("wallet-e", charge)).rejects.toThrow("قبلاً");
  });
});

describe("decision on a paid purchase that was not delivered", () => {
  test.each(["redeliver", "resolve"] as const)(
    "%s names the purchase and the reason",
    async (decision) => {
      await decidePayment("intent-1", decision, "the account was opened again");
      expect(client.POST).toHaveBeenCalledExactlyOnceWith(
        `/api/admin/v1/payments/{intent_uuid}/${decision}`,
        {
          params: { path: { intent_uuid: "intent-1" } },
          body: { reason: "the account was opened again" },
        },
      );
    },
  );

  test("a purchase somebody else already handled says so", async () => {
    client.POST.mockRejectedValueOnce(refused(409));
    await expect(decidePayment("intent-1", "resolve", "a")).rejects.toThrow(
      "قبلاً",
    );
  });
});

describe("requests that cannot be undone", () => {
  test("a user is deleted by the phone number that was typed", async () => {
    await hardDeleteUser("09120000001");
    expect(client.DELETE).toHaveBeenCalledExactlyOnceWith(
      "/api/admin/v1/users",
      { body: { phone_number: "09120000001" } },
    );
  });

  test("bulk delete sends only the selected files", async () => {
    await deleteBulkFiles(["file-1", "file-2"]);
    expect(client.POST).toHaveBeenCalledExactlyOnceWith(
      "/api/admin/v1/file-manager/files/delete-bulk",
      { body: { file_uuids: ["file-1", "file-2"] } },
    );
  });

  test("revoking one session names the user and that session", async () => {
    await revokeUserSession("user-1", "session-1");
    expect(client.DELETE).toHaveBeenCalledExactlyOnceWith(
      "/api/admin/v1/auth/users/{user_uuid}/sessions/{session_uuid}",
      expect.objectContaining({
        params: { path: { user_uuid: "user-1", session_uuid: "session-1" } },
      }),
    );
  });

  test("revoking all sessions names only the user", async () => {
    await revokeAllSessions("user-1", "stolen phone");
    expect(client.DELETE).toHaveBeenCalledExactlyOnceWith(
      "/api/admin/v1/auth/users/{user_uuid}/sessions",
      {
        params: { path: { user_uuid: "user-1" } },
        body: { reason: "stolen phone" },
      },
    );
  });

  test.each([
    ["delete a user", () => hardDeleteUser("09120000001")],
    ["delete files", () => deleteBulkFiles(["file-1"])],
    ["revoke a session", () => revokeUserSession("user-1", "session-1")],
    ["revoke all sessions", () => revokeAllSessions("user-1")],
  ])("a refusal to %s reaches the caller", async (_name, act) => {
    client.DELETE.mockRejectedValue(refused(403));
    client.POST.mockRejectedValue(refused(403));
    await expect(act()).rejects.toThrow();
  });
});
