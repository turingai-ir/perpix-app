import { expect, test } from "vite-plus/test";

import {
  createHistory,
  edit,
  redo,
  undo,
} from "../src/shared/lib/history/history-core";

interface Doc {
  items: number[];
  title: string;
}
const start = () => createHistory<Doc>({ items: [], title: "a" });
const push = (n: number) => (draft: Doc) => {
  draft.items.push(n);
};

test("undo and redo walk the steps back and forth", () => {
  let h = edit(edit(start(), push(1)), push(2));
  expect(h.present.items).toEqual([1, 2]);
  h = undo(h);
  expect(h.present.items).toEqual([1]);
  h = undo(h);
  expect(h.present.items).toEqual([]);
  h = redo(redo(h));
  expect(h.present.items).toEqual([1, 2]);
});

test("a new edit drops what could have been redone", () => {
  const h = edit(undo(edit(start(), push(1))), push(2));
  expect(h.future).toHaveLength(0);
  expect(h.present.items).toEqual([2]);
});

test("an edit that changes nothing is not a step", () => {
  const h = start();
  expect(edit(h, () => {})).toBe(h);
});

test("edits with the same key are one step, and undo closes it", () => {
  let h = edit(
    edit(edit(start(), push(1), "drag"), push(2), "drag"),
    push(3),
    "drag",
  );
  expect(h.past).toHaveLength(1);
  h = undo(h);
  expect(h.present.items).toEqual([]);
  h = redo(h);
  expect(h.present.items).toEqual([1, 2, 3]);
  // After a redo the step is finished: the same key starts a new step.
  h = edit(h, push(4), "drag");
  expect(h.past).toHaveLength(2);
});

test("a different key starts a new step", () => {
  const h = edit(edit(start(), push(1), "a"), push(2), "b");
  expect(h.past).toHaveLength(2);
});

test("undo reopens nothing: the step below is closed", () => {
  let h = edit(edit(start(), push(1), "k"), (d) => void (d.title = "b"));
  h = undo(h);
  h = edit(h, push(9), "k");
  expect(h.past).toHaveLength(2);
});

test("the history keeps only the limit of steps", () => {
  let h = start();
  for (let i = 0; i < 5; i++) h = edit(h, push(i), undefined, 3);
  expect(h.past).toHaveLength(3);
});
