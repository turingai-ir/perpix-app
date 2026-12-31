import { describe, expect, it } from "vite-plus/test";

import { parseCheckoutIntent } from "./checkout-intent";

describe("parseCheckoutIntent", () => {
  it("reads the plan and its kind", () => {
    expect(parseCheckoutIntent("?plan=CREATOR&kind=core")).toEqual({
      plan: "CREATOR",
      kind: "core",
    });
    expect(parseCheckoutIntent("?plan=caption-LOW_USAGE&kind=caption")).toEqual(
      { plan: "caption-LOW_USAGE", kind: "caption" },
    );
  });

  it("defaults to the content plans", () => {
    expect(parseCheckoutIntent("?plan=BUSINESS")?.kind).toBe("core");
  });

  it("rejects a missing, malformed or unknown value", () => {
    expect(parseCheckoutIntent("")).toBeNull();
    expect(parseCheckoutIntent("?plan=")).toBeNull();
    expect(parseCheckoutIntent("?plan=a/b")).toBeNull();
    expect(parseCheckoutIntent("?plan=<script>")).toBeNull();
    expect(parseCheckoutIntent(`?plan=${"A".repeat(65)}`)).toBeNull();
    expect(parseCheckoutIntent("?plan=CREATOR&kind=other")).toBeNull();
  });
});
