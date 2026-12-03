import { expect, test } from "@playwright/test";

import { designKey, metaKey } from "../storage/keys";
import { planSweep, type SweepInput } from "../storage/sweep-plan";

const A = "aaaaaaaa-4f50-4162-8394-a5b6c7d8e9f0";
const B = "bbbbbbbb-4f50-4162-8394-a5b6c7d8e9f0";
const NOW = 1_000_000_000_000;
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const input = (patch: Partial<SweepInput> = {}): SweepInput => ({
  now: NOW,
  keys: [],
  metas: {},
  jobs: [],
  outputs: [],
  unsyncedDrafts: new Set(),
  serverDesigns: new Set([A, B]),
  serverListAt: NOW,
  lockedDesigns: new Set(),
  opfsFiles: [],
  underPressure: false,
  ...patch,
});

const meta = (designId: string, patch = {}) => ({
  designId,
  lastOpenedAt: NOW - HOUR,
  expireAt: null,
  ...patch,
});

const draft = (id: string) => designKey(id, "draft", "current");
const job = (id: string, jobId: string) => designKey(id, "export-job", jobId);
const chunk = (id: string, jobId: string, n: number) =>
  designKey(id, "export-chunk", `${jobId}/${n}`);
const output = (id: string, jobId: string) =>
  designKey(id, "export-output", jobId);
const file = (id: string, jobId: string) =>
  `designs/${id}/export-output/${jobId}.mp4`;

test.describe("sweep plan", () => {
  test("an ended design goes whole, even with a draft the server never got", () => {
    const plan = planSweep(
      input({
        keys: [draft(A), metaKey(A), draft(B), metaKey(B)],
        metas: {
          [A]: meta(A, { expireAt: NOW }),
          [B]: meta(B, { expireAt: NOW + DAY }),
        },
        unsyncedDrafts: new Set([A, B]),
      }),
    );
    expect(plan.designs).toEqual([A]);
    expect(plan.keys).toEqual([]);
  });

  test("a design the server no longer lists goes", () => {
    const plan = planSweep(
      input({
        keys: [draft(A)],
        metas: { [A]: meta(A) },
        serverDesigns: new Set([B]),
      }),
    );
    expect(plan.designs).toEqual([A]);
  });

  test("a partial server list proves nothing, and a design opened after it is not judged by it", () => {
    const keys = [draft(A), draft(B)];
    const metas = { [A]: meta(A), [B]: meta(B, { lastOpenedAt: NOW + 1 }) };
    expect(
      planSweep(input({ keys, metas, serverDesigns: null })).designs,
    ).toEqual([]);
    expect(
      planSweep(input({ keys, metas, serverDesigns: new Set() })).designs,
    ).toEqual([A]);
  });

  test("a locked design loses nothing, even a job of eight days", () => {
    const plan = planSweep(
      input({
        keys: [job(A, "j"), chunk(A, "j", 0), output(A, "j")],
        metas: { [A]: meta(A) },
        jobs: [
          {
            designId: A,
            jobId: "j",
            status: "failed",
            updatedAt: NOW - 8 * DAY,
          },
        ],
        outputs: [
          {
            designId: A,
            jobId: "j",
            createdAt: NOW - 3 * DAY,
            downloaded: true,
          },
        ],
        lockedDesigns: new Set([A]),
        underPressure: true,
        opfsFiles: [file(A, "j")],
      }),
    );
    expect(plan).toMatchObject({ keys: [], designs: [], opfsFiles: [] });
    expect(plan.pressureSteps.flatMap((s) => s.keys)).toEqual([]);
  });

  test("a locked design that has ended is still removed", () => {
    const plan = planSweep(
      input({
        keys: [draft(A)],
        metas: { [A]: meta(A, { expireAt: NOW - 1 }) },
        lockedDesigns: new Set([A]),
      }),
    );
    expect(plan.designs).toEqual([A]);
  });

  test("an output goes at exactly 24 hours, not a millisecond before", () => {
    const base = {
      keys: [output(A, "j")],
      metas: { [A]: meta(A) },
      opfsFiles: [file(A, "j")],
    };
    const at = (createdAt: number) =>
      planSweep(
        input({
          ...base,
          outputs: [{ designId: A, jobId: "j", createdAt, downloaded: false }],
        }),
      );
    expect(at(NOW - DAY + 1).keys).toEqual([]);
    expect(at(NOW - DAY).keys).toEqual([output(A, "j")]);
    expect(at(NOW - DAY).opfsFiles).toEqual([file(A, "j")]);
  });

  test("chunks of a finished job go, those of a running job stay", () => {
    const plan = planSweep(
      input({
        keys: [job(A, "d"), chunk(A, "d", 0), job(A, "r"), chunk(A, "r", 0)],
        metas: { [A]: meta(A) },
        jobs: [
          { designId: A, jobId: "d", status: "done", updatedAt: NOW },
          { designId: A, jobId: "r", status: "running", updatedAt: NOW },
        ],
      }),
    );
    expect(plan.keys).toEqual([chunk(A, "d", 0)]);
  });

  test("an abandoned job goes with its chunks and snapshot after a week", () => {
    const snapshot = designKey(A, "snapshot", "j");
    const keys = [job(A, "j"), chunk(A, "j", 0), snapshot];
    const at = (updatedAt: number) =>
      planSweep(
        input({
          keys,
          metas: { [A]: meta(A) },
          jobs: [{ designId: A, jobId: "j", status: "failed", updatedAt }],
        }),
      ).keys;
    expect(at(NOW - 7 * DAY + 1)).toEqual([]);
    expect(at(NOW - 7 * DAY)).toEqual([...keys].sort());
  });

  test("only the newest thumbnail and waveform stay", () => {
    const keys = ["thumbnail", "waveform"].flatMap((kind) =>
      [1, 2, 10].map((revision) =>
        designKey(A, kind as "thumbnail", String(revision)),
      ),
    );
    const plan = planSweep(input({ keys, metas: { [A]: meta(A) } }));
    expect(plan.keys).toEqual(
      ["thumbnail", "waveform"]
        .flatMap((kind) =>
          [1, 2].map((r) => designKey(A, kind as "proxy", String(r))),
        )
        .sort(),
    );
  });

  test("broken records go: a chunk with no job, a file with no record, a record with no file", () => {
    const plan = planSweep(
      input({
        keys: [chunk(A, "gone", 0), output(A, "nofile")],
        metas: { [A]: meta(A) },
        outputs: [
          { designId: A, jobId: "nofile", createdAt: NOW, downloaded: false },
        ],
        opfsFiles: [file(A, "orphan")],
      }),
    );
    expect(plan.keys).toEqual(
      [chunk(A, "gone", 0), output(A, "nofile")].sort(),
    );
    expect(plan.opfsFiles).toEqual([file(A, "orphan")]);
  });

  test("without knowing what OPFS holds, no record is called fileless", () => {
    const plan = planSweep(
      input({
        keys: [output(A, "j")],
        metas: { [A]: meta(A) },
        outputs: [
          { designId: A, jobId: "j", createdAt: NOW, downloaded: false },
        ],
        opfsFiles: null,
      }),
    );
    expect(plan.keys).toEqual([]);
  });

  test("keys of other code are reported and never removed", () => {
    const plan = planSweep(
      input({
        keys: [
          "REACT_QUERY_OFFLINE_CACHE",
          "file-manager:completion:x",
          "meta/benchmark",
          draft(A),
        ],
        metas: { [A]: meta(A) },
      }),
    );
    expect(plan.unknownKeys).toEqual([
      "REACT_QUERY_OFFLINE_CACHE",
      "file-manager:completion:x",
    ]);
    expect(plan.keys).toEqual([]);
  });

  test("under pressure the steps go proxy, thumbnail, waveform, downloaded output, and never a fresh undownloaded one", () => {
    const proxy = designKey(A, "proxy", "p");
    const thumb = designKey(A, "thumbnail", "3");
    const wave = designKey(A, "waveform", "3");
    const plan = planSweep(
      input({
        keys: [proxy, thumb, wave, output(A, "d"), output(A, "u"), draft(A)],
        metas: { [A]: meta(A) },
        outputs: [
          { designId: A, jobId: "d", createdAt: NOW - HOUR, downloaded: true },
          { designId: A, jobId: "u", createdAt: NOW - HOUR, downloaded: false },
        ],
        unsyncedDrafts: new Set([A]),
        opfsFiles: [file(A, "d"), file(A, "u")],
        underPressure: true,
      }),
    );
    expect(plan.keys).toEqual([]);
    expect(plan.pressureSteps).toEqual([
      { keys: [proxy], opfsFiles: [] },
      { keys: [thumb], opfsFiles: [] },
      { keys: [wave], opfsFiles: [] },
      { keys: [output(A, "d")], opfsFiles: [file(A, "d")] },
    ]);
  });

  test("not under pressure there are no steps", () => {
    const plan = planSweep(
      input({ keys: [designKey(A, "proxy", "p")], metas: { [A]: meta(A) } }),
    );
    expect(plan.pressureSteps).toEqual([]);
  });

  test("planning twice gives the same plan and leaves the input alone", () => {
    const given = input({
      keys: [chunk(A, "d", 0), job(A, "d"), draft(B)],
      metas: { [A]: meta(A), [B]: meta(B, { expireAt: NOW - 1 }) },
      jobs: [{ designId: A, jobId: "d", status: "done", updatedAt: NOW }],
    });
    const copy = structuredClone({
      ...given,
      unsyncedDrafts: [],
      serverDesigns: [],
      lockedDesigns: [],
    });
    const first = planSweep(given);
    expect(planSweep(given)).toEqual(first);
    expect(
      structuredClone({
        ...given,
        unsyncedDrafts: [],
        serverDesigns: [],
        lockedDesigns: [],
      }),
    ).toEqual(copy);
  });
});
