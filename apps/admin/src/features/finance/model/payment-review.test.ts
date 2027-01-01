import { describe, expect, it } from "vite-plus/test";
import { paymentDecisions } from "./payment-review";

const payment = {
  fulfillment_status: "SUCCEEDED",
  review_reason: null,
  resolved_at: null,
} as const;

describe("paymentDecisions", () => {
  it("offers both for what could not be delivered", () => {
    expect(
      paymentDecisions({ ...payment, fulfillment_status: "NEEDS_REVIEW" }),
    ).toEqual(["redeliver", "resolve"]);
  });

  it("only closes a repeated payment of what was delivered", () => {
    expect(
      paymentDecisions({ ...payment, review_reason: "OVERPAYMENT" }),
    ).toEqual(["resolve"]);
  });

  it("offers nothing for the rest", () => {
    expect(paymentDecisions(payment)).toEqual([]);
    expect(
      paymentDecisions({
        ...payment,
        fulfillment_status: "PENDING",
        review_reason: "OVERPAYMENT",
      }),
    ).toEqual([]);
    expect(
      paymentDecisions({
        ...payment,
        fulfillment_status: "NEEDS_REVIEW",
        resolved_at: "2026-12-05T00:00:00Z",
      }),
    ).toEqual([]);
  });
});
