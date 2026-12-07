import { expect, test } from "@playwright/test";

import { DecodeRecovery } from "../model/decode-recovery";

test("the first failure is retried, the next one in a row is final", () => {
  const recovery = new DecodeRecovery();
  expect(recovery.failed()).toBe("retry");
  expect(recovery.failed()).toBe("give-up");
});

test("a success in between makes the next failure a first one again", () => {
  const recovery = new DecodeRecovery();
  expect(recovery.failed()).toBe("retry");
  recovery.succeeded();
  expect(recovery.failed()).toBe("retry");
});

test("after giving up it keeps saying so", () => {
  const recovery = new DecodeRecovery();
  recovery.failed();
  recovery.failed();
  expect(recovery.failed()).toBe("give-up");
});
