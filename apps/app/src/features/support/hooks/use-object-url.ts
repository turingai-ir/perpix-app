import { useEffect, useMemo } from "react";

/** A link to a file that is still only on this device. */
export function useObjectUrl(file: File | null) {
  const url = useMemo(
    () => (file ? URL.createObjectURL(file) : undefined),
    [file],
  );

  useEffect(() => {
    if (!url) return;
    return () => URL.revokeObjectURL(url);
  }, [url]);

  return url;
}
