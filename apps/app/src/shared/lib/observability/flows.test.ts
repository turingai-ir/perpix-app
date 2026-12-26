import { describe, expect, it } from "vite-plus/test";

import { flowOf, isReportableFailure } from "./flows";

describe("flowOf", () => {
  it("names the flow of a route template", () => {
    expect(flowOf("/api/v1/wallet/charge")).toBe("wallet");
    expect(flowOf("/api/v1/payment-intents/{intent_uuid}")).toBe("payment");
    expect(flowOf("/api/v1/ai-task/generate")).toBe("generation");
    expect(flowOf("/api/v1/llm-gateway/models")).toBe("llm_gateway");
    expect(flowOf("/api/v1/readiness")).toBeNull();
  });
});

describe("isReportableFailure", () => {
  it("reports server errors and blocking client errors only", () => {
    expect(isReportableFailure(500)).toBe(true);
    expect(isReportableFailure(402)).toBe(true);
    expect(isReportableFailure(422)).toBe(false);
    expect(isReportableFailure(401)).toBe(false);
  });
});
