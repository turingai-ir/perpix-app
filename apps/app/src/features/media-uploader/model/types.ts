import type { FileManagerUploadStatus } from "@/features/file-manager";

export type MediaPreviewType = "audio" | "image" | "video";

export interface UploadedMediaItem {
  id: string;
}

export interface LocalMediaItem {
  id?: string;
  errorKey?: string;
  file: File;
  status: FileManagerUploadStatus;
}

export interface MediaUploadStripProps {
  uploadedItems: UploadedMediaItem[];
  localItems: LocalMediaItem[];
  label?: string;
  /** Which files these are, on the empty button; the accessible name says what it does as well. */
  fieldLabel?: string;
  /** Follows the field name on the empty button, such as "required". */
  fieldNote?: string;
  showPlaceholder?: boolean;
  accept?: string;
  disabled?: boolean;
  previewType?: MediaPreviewType;
  maxItems?: number;
  onFileSelect?: (file: File) => void | Promise<string | void>;
  /** Sends a failed file again and puts it in the field right away. */
  onRetryFile?: (file: File) => void;
  onUploadedFileSelect?: (id: string) => void;
  onDeleteClick?: (id: string) => void;
  onLocalDeleteClick?: (fileName: string) => void;
}
