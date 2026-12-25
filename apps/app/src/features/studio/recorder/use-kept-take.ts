import { useEffect, useState } from "react";

import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/shared/hooks";
import { readTake } from "./read-take";
import { isStale, type Take } from "./take-model";
import { purgeTakes } from "./take-store";

/**
 * What the device still has from before, looked for when the recorder opens with nothing in hand: a take that was
 * never finished is offered back, and the last one used stays within reach for a day.
 */
export function useKeptTake(open: boolean, holding: boolean) {
  const { t } = useAppTranslate();
  const [unfinished, setUnfinished] = useState<Take | null>(null);
  const [used, setUsed] = useState<Take | null>(null);

  useEffect(() => {
    if (!open || holding) return;
    let gone = false;
    void readTake().then((found) => {
      if (gone || !found) return;
      const { take, lost } = found;
      if (isStale(take, Date.now())) return void purgeTakes();
      if (take.used) return setUsed(take);
      if (lost) toast.warning(t("features.studio.recorder.partLost"));
      setUnfinished(take);
    });
    return () => {
      gone = true;
    };
    // Only on opening: a take thrown away must not be read back.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return {
    unfinished,
    used,
    forget: () => {
      setUnfinished(null);
      setUsed(null);
    },
  };
}
