import {
  DEFAULT_EXPORT_QUALITY,
  isExportQuality,
  type ExportQuality,
} from "../model/export-quality";

const KEY = "studio-v2:export-quality";

/** The quality the user chose last on this device. */
export const storedExportQuality = (): ExportQuality => {
  try {
    const stored = localStorage.getItem(KEY);
    return isExportQuality(stored) ? stored : DEFAULT_EXPORT_QUALITY;
  } catch {
    return DEFAULT_EXPORT_QUALITY;
  }
};

export const rememberExportQuality = (quality: ExportQuality) => {
  try {
    localStorage.setItem(KEY, quality);
  } catch {
    // Storage is not available: the choice lasts until the page is left.
  }
};
