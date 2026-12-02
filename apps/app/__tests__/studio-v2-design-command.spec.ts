import { describe, expect, it } from "vite-plus/test";

import {
  commandsRecipe,
  parseCommands,
  type DesignCommand,
} from "../src/features/studio-v2/model/design-command";
import { EMPTY_DOCUMENT } from "../src/features/studio-v2/model/document";
import {
  createHistory,
  edit,
  undo,
} from "../src/shared/lib/history/history-core";

const canvas = { width: 1000, height: 500 };
const run = (commands: DesignCommand[]) => {
  const history = edit(
    createHistory(EMPTY_DOCUMENT),
    commandsRecipe(commands, canvas),
  );
  return history;
};

describe("design commands", () => {
  it("rejects a reply with one bad command, as a whole", () => {
    const parsed = parseCommands([
      { op: "remove", id: "a" },
      { op: "setDuration", duration: 9999 },
    ]);
    expect(parsed.ok).toBe(false);
    expect(parseCommands([{ op: "fly" }]).ok).toBe(false);
  });

  it("adds, changes and removes objects, all in one history step", () => {
    const parsed = parseCommands([
      { op: "add", object: { kind: "text", text: "سلام", color: "#ef4444" } },
      { op: "add", object: { kind: "icon", icon: "star" } },
      { op: "setDuration", duration: 8 },
    ]);
    if (!parsed.ok) throw new Error(parsed.error);
    const history = run(parsed.commands);
    expect(history.present.objects.map((o) => o.kind)).toEqual([
      "text",
      "icon",
    ]);
    expect(history.present.duration).toBe(8);
    expect(undo(history).present).toEqual(EMPTY_DOCUMENT);
  });

  it("refits a text's height when its words change, and skips unknown ids", () => {
    const added = run([{ op: "add", object: { kind: "text", text: "a" } }]);
    const [text] = added.present.objects;
    if (!text) throw new Error("no text");
    const next = edit(
      added,
      commandsRecipe(
        [
          { op: "update", id: text.id, patch: { text: "a\nb\nc", x: 5 } },
          { op: "remove", id: "missing" },
        ],
        canvas,
      ),
    );
    const changed = next.present.objects[0];
    expect(changed?.x).toBe(5);
    expect(changed?.height).toBeGreaterThan(text.height);
  });
});
