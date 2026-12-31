import { describe, expect, it } from "vite-plus/test";

import { microphoneChoices } from "./microphones";

const device = (deviceId: string, label: string) => ({ deviceId, label });

describe("microphoneChoices", () => {
  it("leaves nothing to choose on a phone with only its own microphone", () => {
    expect(
      microphoneChoices([
        device("a", "Speakerphone"),
        device("b", "Headset earpiece"),
      ]),
    ).toEqual([{ deviceId: "a", label: null }]);
  });

  it("offers a connected microphone beside the phone's own", () => {
    expect(
      microphoneChoices([
        device("a", "Speakerphone"),
        device("b", "Headset earpiece"),
        device("c", "Bluetooth headset"),
      ]),
    ).toEqual([
      { deviceId: "a", label: null },
      { deviceId: "c", label: "Bluetooth headset" },
    ]);
  });

  it("keeps a computer's list as it is", () => {
    expect(
      microphoneChoices([device("a", "Default"), device("b", "USB")]),
    ).toEqual([
      { deviceId: "a", label: "Default" },
      { deviceId: "b", label: "USB" },
    ]);
  });
});
