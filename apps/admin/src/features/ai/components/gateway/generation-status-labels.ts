import type { GenerationStatusEnum } from "../../model/types";

export const GENERATION_STATUS_LABELS: Record<GenerationStatusEnum, string> = {
  PENDING: "در صف",
  SUBMITTING: "در حال ارسال",
  WAITING_RESULT: "در انتظار نتیجه",
  PROCESSING_OUTPUT: "در حال پردازش خروجی",
  COMPLETED: "تکمیل شده",
  FAILED: "ناموفق",
  NEEDS_REVIEW: "نیازمند بررسی",
};
