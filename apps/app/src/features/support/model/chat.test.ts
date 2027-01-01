import { describe, expect, it } from "vite-plus/test";

import {
  canSend,
  photoProblem,
  thread,
  type OutgoingMessage,
  type SupportMessage,
} from "./chat";

const message = (
  uuid: string,
  clientKey: string | null = null,
): SupportMessage => ({
  uuid,
  sender: clientKey ? "user" : "team",
  text: uuid,
  file_uuid: null,
  photo_status: null,
  client_key: clientKey,
  created_at: "2027-01-01T10:00:00Z",
});

const outgoing = (clientKey: string): OutgoingMessage => ({
  clientKey,
  text: "hi",
  photo: null,
  fileUuid: null,
  failed: false,
});

describe("the thread of a support chat", () => {
  it("reads oldest first across pages that come newest first", () => {
    const { messages } = thread(
      [{ items: [message("3"), message("2")] }, { items: [message("1")] }],
      [],
    );

    expect(messages.map((item) => item.uuid)).toEqual(["1", "2", "3"]);
  });

  it("shows a message once when a new page repeats it", () => {
    const { messages } = thread(
      [{ items: [message("3"), message("2")] }, { items: [message("2")] }],
      [],
    );

    expect(messages.map((item) => item.uuid)).toEqual(["2", "3"]);
  });

  it("forgets a waiting message once the server has it", () => {
    const { waiting } = thread(
      [{ items: [message("1", "a")] }],
      [outgoing("a"), outgoing("b")],
    );

    expect(waiting.map((item) => item.clientKey)).toEqual(["b"]);
  });
});

describe("a photo for support", () => {
  it("takes the three kinds of picture", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      expect(photoProblem({ type, size: 10 * 1024 * 1024 })).toBeNull();
    }
  });

  it("refuses anything else", () => {
    expect(photoProblem({ type: "video/mp4", size: 1 })).toBe("type");
    expect(photoProblem({ type: "image/gif", size: 1 })).toBe("type");
  });

  it("refuses more than ten megabytes", () => {
    expect(
      photoProblem({ type: "image/png", size: 10 * 1024 * 1024 + 1 }),
    ).toBe("size");
  });
});

describe("sending", () => {
  it("needs words or a photo", () => {
    expect(canSend("  \n ", false)).toBe(false);
    expect(canSend("hi", false)).toBe(true);
    expect(canSend("", true)).toBe(true);
  });
});
