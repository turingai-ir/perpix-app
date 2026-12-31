import { useEffect, useState } from "react";

import { isSpaceLow } from "./take-model";

/** Whether the device is nearly too full for what may still be recorded. */
export function useLowSpace(secondsLeft: number, parts: number): boolean {
  const [low, setLow] = useState(false);

  useEffect(() => {
    let gone = false;
    void navigator.storage
      ?.estimate?.()
      .then(({ quota, usage = 0 }) => {
        if (!gone && quota) setLow(isSpaceLow(quota - usage, secondsLeft));
      })
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, [secondsLeft, parts]);

  return low;
}
