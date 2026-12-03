import { useEffect, useRef, useState } from "react";

import { Button } from "@perpix/ui/components/button";

import { useAppTranslate } from "@/shared/hooks";
import { measureConcurrency } from "../export/spike/concurrency";
import {
  descriptionAcrossSessions,
  descriptionAcrossWorkers,
} from "../export/spike/description";
import { measureHiddenTab } from "../export/spike/hidden-tab";
import { measureSpeed } from "../export/spike/speed";
import { measureIndexedDb, measureOpfs } from "../export/spike/storage";
import { probeSupport } from "../export/spike/support";

type ExperimentId =
  | "support"
  | "speed"
  | "concurrency"
  | "descriptionWorkers"
  | "descriptionSessions"
  | "opfs"
  | "indexedDb"
  | "hiddenTab";

interface Outcome {
  state: "running" | "done" | "failed";
  value?: unknown;
}

/** Run one after the other by "run all"; the reload and hidden-tab ones need a person and are run alone. */
const AUTOMATIC: ExperimentId[] = [
  "support",
  "speed",
  "concurrency",
  "descriptionWorkers",
  "opfs",
  "indexedDb",
];
const ALL: ExperimentId[] = [...AUTOMATIC, "descriptionSessions", "hiddenTab"];

const urlOf = (value: unknown) =>
  typeof value === "object" &&
  value !== null &&
  "url" in value &&
  typeof value.url === "string"
    ? value.url
    : null;

/** The dev-only page of the export spike (phase 4a): each experiment on a button, and every result as JSON to copy. */
export function ExportSpike() {
  const { t } = useAppTranslate();
  const [outcomes, setOutcomes] = useState<
    Partial<Record<ExperimentId, Outcome>>
  >({});
  const [frames, setFrames] = useState(0);
  const urls = useRef<string[]>([]);
  useEffect(
    () => () => urls.current.forEach((url) => URL.revokeObjectURL(url)),
    [],
  );

  const runners: Record<ExperimentId, () => Promise<unknown>> = {
    support: probeSupport,
    speed: measureSpeed,
    concurrency: measureConcurrency,
    descriptionWorkers: descriptionAcrossWorkers,
    descriptionSessions: descriptionAcrossSessions,
    opfs: measureOpfs,
    indexedDb: measureIndexedDb,
    hiddenTab: () => measureHiddenTab(setFrames),
  };
  const run = async (id: ExperimentId) => {
    setOutcomes((current) => ({ ...current, [id]: { state: "running" } }));
    try {
      const value = await runners[id]();
      const url = urlOf(value);
      if (url) urls.current.push(url);
      setOutcomes((current) => ({
        ...current,
        [id]: { state: "done", value },
      }));
    } catch (error) {
      const value =
        error instanceof Error
          ? `${error.name}: ${error.message}`
          : String(error);
      setOutcomes((current) => ({
        ...current,
        [id]: { state: "failed", value },
      }));
    }
  };
  const runAll = async () => {
    for (const id of AUTOMATIC) await run(id);
  };
  const report = JSON.stringify(
    { userAgent: navigator.userAgent, outcomes },
    null,
    2,
  );

  return (
    <main className="flex flex-col gap-4 p-4">
      <h1 className="text-title-2 font-semibold">
        {t("features.studioV2.spike.title")}
      </h1>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void runAll()}>
          {t("features.studioV2.spike.runAll")}
        </Button>
        <Button
          variant="subtle"
          onClick={() => void navigator.clipboard.writeText(report)}
        >
          {t("features.studioV2.spike.copy")}
        </Button>
      </div>
      {ALL.map((id) => {
        const outcome = outcomes[id];
        const url = urlOf(outcome?.value);
        return (
          <section
            key={id}
            className="flex flex-col gap-2 rounded-lg border p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">
                {t(`features.studioV2.spike.experiments.${id}`)}
              </h2>
              <Button
                size="sm"
                variant="subtle"
                disabled={outcome?.state === "running"}
                onClick={() => void run(id)}
              >
                {t("features.studioV2.spike.run")}
              </Button>
            </div>
            {id === "hiddenTab" && outcome?.state === "running" ? (
              <p>{t("features.studioV2.spike.frames", { count: frames })}</p>
            ) : null}
            {outcome ? (
              <pre dir="ltr" className="overflow-x-auto text-caption">
                {outcome.state}: {JSON.stringify(outcome.value, null, 2)}
              </pre>
            ) : null}
            {url ? (
              <video
                dir="ltr"
                src={url}
                controls
                muted
                className="max-w-full"
              />
            ) : null}
          </section>
        );
      })}
      <textarea
        dir="ltr"
        readOnly
        value={report}
        rows={10}
        className="rounded-lg border p-2 text-caption"
      />
    </main>
  );
}
