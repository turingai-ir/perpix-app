import { describe, expect, it } from "vite-plus/test";

import type { DesignDocument } from "./document";
import { OPEN_GATE, exportGate, firstSeconds } from "./export-gate";

const limits = { maxSeconds: 60, perDay: 5 };

describe("exportGate", () => {
  it("lets everything through while the plan is not known", () => {
    expect(exportGate(null, 600, 100)).toEqual(OPEN_GATE);
  });

  it("counts the day's videos down and cuts only what is too long", () => {
    expect(exportGate(limits, 60, 3)).toEqual({
      spent: false,
      left: 2,
      cutTo: null,
    });
    expect(exportGate(limits, 90, 7)).toEqual({
      spent: true,
      left: 0,
      cutTo: 60,
    });
  });

  it("does not count or cut without limits", () => {
    expect(exportGate({ maxSeconds: null, perDay: null }, 600, 99)).toEqual(
      OPEN_GATE,
    );
  });
});

describe("firstSeconds", () => {
  it("leaves out what starts later and ends what runs past", () => {
    const object = (id: string, start: number, duration: number) =>
      ({ id, start, duration }) as DesignDocument["objects"][number];
    const cut = firstSeconds(
      {
        duration: 90,
        objects: [object("a", 0, 90), object("b", 50, 5), object("c", 60, 10)],
      } as DesignDocument,
      60,
    );
    expect(cut.duration).toBe(60);
    expect(cut.objects.map((o) => [o.id, o.duration])).toEqual([
      ["a", 60],
      ["b", 5],
    ]);
  });
});
