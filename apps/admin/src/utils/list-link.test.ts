import { describe, expect, test } from "vite-plus/test";

import { listLink } from "./list-link";

describe("listLink", () => {
  test("puts the filters where a list page reads them", () => {
    expect(
      listLink("/finance/payments", {
        financial_status: "FAILED",
        created_from: "2026-12-01T00:00:00.000Z",
      }),
    ).toBe(
      "/finance/payments?financial_status=FAILED&created_from=2026-12-01T00%3A00%3A00.000Z",
    );
  });

  test("leaves a path without filters as it is", () => {
    expect(listLink("/users", {})).toBe("/users");
  });
});
