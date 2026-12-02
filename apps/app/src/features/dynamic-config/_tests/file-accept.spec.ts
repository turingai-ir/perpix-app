import { expect, test } from "@playwright/test";

import { getAcceptList } from "../components/file-upload/media";

test("the picker offers only what the gateway's file contract accepts", () => {
  const accept = getAcceptList({
    type: "array",
    "x-file": {
      type: "list",
      accept: ["video/mp4", "video/webm", "video/quicktime"],
    },
    file_constraints: { content_types: ["video/mp4"] },
  });

  expect(accept).toEqual(["video/mp4"]);
});

test("a contract type matches every label a browser gives that format", () => {
  const accept = getAcceptList({
    type: "array",
    "x-file": {
      type: "list",
      accept: ["audio/mp3", "audio/mpeg", "audio/x-wav", "audio/m4a"],
    },
    file_constraints: { content_types: ["audio/mpeg", "audio/wav"] },
  });

  expect(accept).toEqual(["audio/mp3", "audio/mpeg", "audio/x-wav"]);
});

test("a list field reads the contract of its items", () => {
  const accept = getAcceptList({
    type: "array",
    "x-file": { type: "list", accept: ["image/png", "image/webp"] },
    items: {
      type: "string",
      file_constraints: { content_types: ["image/png"] },
    },
  });

  expect(accept).toEqual(["image/png"]);
});

test("without a contract the picker keeps the field's own accept list", () => {
  const accept = getAcceptList({
    type: "string",
    "x-file": { type: "single", accept: ["video/webm"] },
  });

  expect(accept).toEqual(["video/webm"]);
});
