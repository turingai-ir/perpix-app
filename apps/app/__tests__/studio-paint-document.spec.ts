import { expect, test, vi } from "vite-plus/test";

import type { DesignDocument } from "../src/features/studio/model/document";
import { paintDocument } from "../src/features/studio/model/paint-document";
import type { Painter } from "../src/features/studio/objects/base";
import { OBJECT_PAINTERS } from "../src/features/studio/objects/painters";

const icon = (id: string, start: number, duration: number) => ({
  id,
  kind: "icon" as const,
  icon: "Heart",
  color: "#000",
  x: 100,
  y: 50,
  width: 40,
  height: 20,
  rotation: 90,
  start,
  duration,
  animation: {},
});

const painter = () => {
  const calls: string[] = [];
  const record =
    (name: string) =>
    (...args: unknown[]) =>
      calls.push(`${name}(${args.join(",")})`);
  const target = new Proxy(
    { fillStyle: "" },
    {
      get: (object, key) =>
        key in object
          ? object[key as keyof typeof object]
          : record(String(key)),
    },
  );
  return { painter: target as unknown as Painter, calls };
};

const document: DesignDocument = {
  duration: 5,
  objects: [icon("a", 0, 2), icon("b", 3, 2)],
};

test("only the objects that are on at that time are painted, each in its own box", () => {
  const paint = vi
    .spyOn(OBJECT_PAINTERS.icon, "paint")
    .mockImplementation(() => {});
  const { painter: target, calls } = painter();

  paintDocument(target, document, { width: 200, height: 100 }, 1);

  expect(paint).toHaveBeenCalledTimes(1);
  expect(paint.mock.calls[0]?.[1]).toMatchObject({ id: "a" });
  expect(calls).toContain("fillRect(0,0,200,100)");
  // Moved to the centre, turned, then to the corner of the box.
  expect(calls).toContain("translate(100,50)");
  expect(calls).toContain(`rotate(${Math.PI / 2})`);
  expect(calls).toContain("translate(-20,-10)");
  paint.mockRestore();
});

test("the last instant of the design shows the clips that run to its end", () => {
  const paint = vi
    .spyOn(OBJECT_PAINTERS.icon, "paint")
    .mockImplementation(() => {});
  paintDocument(painter().painter, document, { width: 200, height: 100 }, 5);
  expect(paint.mock.calls.map(([, object]) => object.id)).toEqual(["b"]);
  paint.mockRestore();
});
