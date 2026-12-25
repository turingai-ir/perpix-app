import { getPref, setPref } from "@/shared/lib/app-storage";
import {
  DEFAULT_EXPORT_QUALITY,
  isExportQuality,
  type ExportQuality,
} from "../model/export-quality";

/** The quality the user chose last on this device (unified versioned IndexedDB storage). */
export const storedExportQuality = (): ExportQuality => {
  const stored = getPref<string>(
    "studio:export-quality",
    DEFAULT_EXPORT_QUALITY,
  );
  return isExportQuality(stored) ? stored : DEFAULT_EXPORT_QUALITY;
};

export const rememberExportQuality = (quality: ExportQuality) => {
  setPref("studio:export-quality", quality);
};
