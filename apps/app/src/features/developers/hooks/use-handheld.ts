import { useState } from "react";

/** True on a phone, where the tool being connected is most likely on another device. */
export function useHandheld(): boolean {
  const [handheld] = useState(
    () => window.matchMedia("(pointer: coarse) and (max-width: 48rem)").matches,
  );
  return handheld;
}
