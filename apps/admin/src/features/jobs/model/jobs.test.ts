import { describe, expect, it } from "vite-plus/test";
import { actionsOf, kindsOf, totalsByState } from "./jobs";

const counts = [
  { kind: "payment_fulfill", state: "discarded", count: 2 },
  { kind: "live_tell", state: "discarded", count: 3 },
  { kind: "live_tell", state: "completed", count: 10 },
];

describe("background jobs", () => {
  it("adds the counts of the kinds by state", () => {
    expect(totalsByState(counts)).toEqual({ discarded: 5, completed: 10 });
  });

  it("lists each kind once, in order", () => {
    expect(kindsOf(counts)).toEqual(["live_tell", "payment_fulfill"]);
  });

  it("offers only what the server allows in a state", () => {
    expect(actionsOf("discarded")).toEqual({ retry: true, cancel: false });
    expect(actionsOf("retryable")).toEqual({ retry: true, cancel: true });
    expect(actionsOf("available")).toEqual({ retry: false, cancel: true });
    expect(actionsOf("running")).toEqual({ retry: false, cancel: false });
    expect(actionsOf("completed")).toEqual({ retry: false, cancel: false });
  });
});
