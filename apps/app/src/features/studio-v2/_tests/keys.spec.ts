import { expect, test } from "@playwright/test";

import {
  assetKey,
  designKey,
  designPrefix,
  globalKey,
  isGlobalKey,
  metaKey,
  opfsPath,
  parseKey,
} from "../storage/keys";

const ID = "0b1c2d3e-4f50-4162-8394-a5b6c7d8e9f0";

test.describe("storage keys", () => {
  test("a design key parses back, and its id may hold slashes", () => {
    expect(parseKey(designKey(ID, "export-chunk", "job/12"))).toEqual({
      designId: ID,
      kind: "export-chunk",
      id: "job/12",
    });
  });

  test("the meta key parses as meta", () => {
    expect(parseKey(metaKey(ID))).toEqual({
      designId: ID,
      kind: "meta",
      id: "",
    });
  });

  test("a design id that is not a uuid is refused", () => {
    expect(() => designKey("a/b", "draft", "current")).toThrow();
    expect(() => designPrefix("a")).toThrow();
    expect(() => metaKey("")).toThrow();
  });

  test("keys of other code are unknown", () => {
    expect(parseKey("REACT_QUERY_OFFLINE_CACHE")).toBeNull();
    expect(parseKey("file-manager:completion:x")).toBeNull();
    expect(parseKey(`design/${ID}/nonsense/x`)).toBeNull();
    expect(parseKey(`design/${ID}/draft/`)).toBeNull();
  });

  test("global keys are recognised and are not design keys", () => {
    expect(isGlobalKey(globalKey("benchmark"))).toBe(true);
    expect(isGlobalKey(designKey(ID, "draft", "current"))).toBe(false);
    expect(parseKey(globalKey("benchmark"))).toBeNull();
  });

  test("the prefix of one design never matches another", () => {
    expect(designKey(ID, "draft", "current").startsWith(designPrefix(ID))).toBe(
      true,
    );
    expect(assetKey("abc")).toBe("asset/abc");
    expect(opfsPath(ID, "export-output", "a.mp4")).toBe(
      `designs/${ID}/export-output/a.mp4`,
    );
  });
});
