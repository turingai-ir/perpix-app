import { describe, expect, it } from "vite-plus/test";

import { pickBackCamera, type Lens } from "./pick-camera";

const lens = (label: string, main = false): Lens => ({
  deviceId: label,
  label,
  torch: main,
  continuousFocus: main,
});

// The cameras of a Samsung A54, in the order it may list them.
const A54 = [
  lens("camera 1, facing front"),
  lens("camera 3, facing front"),
  lens("camera 2, facing back"),
  lens("camera 0, facing back", true),
];

describe("pickBackCamera", () => {
  it("takes the main lens: the one with a torch and focus that follows", () => {
    expect(pickBackCamera(A54)).toBe("camera 0, facing back");
  });

  it("finds it wherever it is numbered", () => {
    expect(
      pickBackCamera([
        lens("camera 0, facing back"),
        lens("camera 2, facing back", true),
      ]),
    ).toBe("camera 2, facing back");
  });

  it("takes the lowest number when none says more", () => {
    expect(pickBackCamera(A54.map((item) => lens(item.label)))).toBe(
      "camera 0, facing back",
    );
  });

  it("leaves the choice to the browser when nothing tells them apart", () => {
    expect(
      pickBackCamera([lens("Back Camera"), lens("Back Ultra Wide Camera")]),
    ).toBeNull();
    expect(pickBackCamera([lens("camera 1, facing front")])).toBeNull();
    expect(pickBackCamera([])).toBeNull();
  });

  it("reads the names Chrome gives camera2 devices", () => {
    expect(
      pickBackCamera([
        lens("camera2 2, facing back"),
        lens("camera2 0, facing back"),
      ]),
    ).toBe("camera2 0, facing back");
  });
});
