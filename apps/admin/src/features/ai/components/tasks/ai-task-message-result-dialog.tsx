import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { useAiTaskMessageResult } from "../../hooks/use-ai-task-message-result";
import { useAppTranslate } from "@/hooks";
import {
  ClockIcon,
  TriangleAlertIcon,
  CpuIcon,
  CopyIcon,
  CheckIcon,
  MessageSquareIcon,
  BotIcon,
  UserIcon,
  SettingsIcon,
  CircleCheckIcon,
} from "@animateicons/react/lucide";
import { toast } from "@perpix/ui/components/toast";

interface AiTaskMessageResultDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userUuid?: string;
  taskMessageUuid?: string;
}

export function AiTaskMessageResultDialog({
  open,
  onOpenChange,
  userUuid,
  taskMessageUuid,
}: AiTaskMessageResultDialogProps) {
  const { t } = useAppTranslate();
  const [copied, setCopied] = useState(false);
  const { result, isLoading, error } = useAiTaskMessageResult(
    userUuid,
    taskMessageUuid,
  );

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("متن پیام در کلیپ‌بورد کپی شد.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("خطا در کپی کردن متن.");
    }
  };

  const renderRoleBadge = (role?: string) => {
    switch (role) {
      case "ASSISTANT":
        return (
          <Badge size="sm" variant="info">
            <BotIcon className="size-3" />
            دستیار (Assistant)
          </Badge>
        );
      case "USER":
        return (
          <Badge size="sm" variant="info">
            <UserIcon className="size-3" />
            کاربر (UserIcon)
          </Badge>
        );
      case "SYSTEM":
        return (
          <Badge size="sm" variant="subtle">
            <SettingsIcon className="size-3" />
            سیستم (System)
          </Badge>
        );
      default:
        return (
          <Badge size="sm" variant="outline" className="font-mono">
            {role || "—"}
          </Badge>
        );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="full" closeLabel="بستن">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CpuIcon className="size-5 text-info" />
            {t("features.ai.tasks.messageResultTitle", {
              defaultValue: "نتیجه اجرای پیام وظیفه",
            })}
          </DialogTitle>
          <DialogDescription>
            {t("features.ai.tasks.messageResultDesc", {
              defaultValue:
                "مشاهده خروجی، نقش و متادیتای پردازش شده توسط هوش مصنوعی",
            })}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4 py-4">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : error ? (
          <div className="rounded-control border border-destructive/20 bg-destructive/10 p-4 text-body text-destructive">
            {error instanceof Error
              ? error.message
              : "خطا در دریافت نتیجه پیام"}
          </div>
        ) : !result ? (
          <div className="py-6 text-center text-body text-muted-foreground">
            {t("features.ai.tasks.noResult", {
              defaultValue: "نتیجه‌ای برای این پیام یافت نشد.",
            })}
          </div>
        ) : (
          <div className="space-y-4 py-2 text-body">
            {/* Status and Role */}
            <div className="grid grid-cols-1 gap-4 rounded-control border bg-muted/40 p-3 sm:grid-cols-2">
              <div>
                <span className="block text-footnote text-muted-foreground">
                  {t("features.ai.tasks.taskStatus", {
                    defaultValue: "وضعیت وظیفه",
                  })}
                  :
                </span>
                <div className="mt-1 flex items-center gap-2 font-medium">
                  {result.task_status === "IN_PROGRESS" ? (
                    <Badge size="sm" variant="subtle">
                      <ClockIcon className="size-3" />
                      در حال پردازش
                    </Badge>
                  ) : result.task_status === "FAILED" ? (
                    <Badge size="sm" variant="destructive">
                      <TriangleAlertIcon className="size-3" />
                      ناموفق
                    </Badge>
                  ) : result.task_status === "SUCCESS" ? (
                    <Badge size="sm" variant="success">
                      <CircleCheckIcon className="size-3" />
                      موفق
                    </Badge>
                  ) : (
                    <Badge size="sm" variant="outline">
                      {result.task_status || "—"}
                    </Badge>
                  )}
                </div>
              </div>

              <div>
                <span className="block text-footnote text-muted-foreground">
                  نقش پیام (Role):
                </span>
                <div className="mt-1">{renderRoleBadge(result.role)}</div>
              </div>
            </div>

            {/* Model Info */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border bg-card p-3 text-footnote">
              <span className="text-muted-foreground">
                {t("features.ai.tasks.modelUuid", {
                  defaultValue: "شناسه مدل انتخابی",
                })}
                :
              </span>
              <span
                className="min-w-0 font-mono font-medium break-all"
                dir="ltr"
              >
                {result.ai_model_uuid || "پیش‌فرض"}
              </span>
            </div>

            {/* Message Content */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-footnote font-semibold text-foreground">
                  <MessageSquareIcon className="size-4 text-info" />
                  محتوای پیام خروجی:
                </span>
                {result.message && (
                  <Button
                    variant="ghost"
                    size="sm"

                    onClick={() => handleCopy(result.message || "")}
                  >
                    {copied ? (
                      <CheckIcon className="size-3 text-success" />
                    ) : (
                      <CopyIcon className="size-3" />
                    )}
                    {copied ? "کپی شد" : "کپی متن"}
                  </Button>
                )}
              </div>
              <div
                className="max-h-60 overflow-y-auto rounded-control border bg-muted/30 p-3 text-footnote leading-relaxed whitespace-pre-wrap select-text"
                dir="auto"
              >
                {result.message || (
                  <span className="text-muted-foreground italic">
                    پیامی ثبت نشده است.
                  </span>
                )}
              </div>
            </div>

            {/* Model Config */}
            {result.ai_model_config &&
              Object.keys(result.ai_model_config).length > 0 && (
                <div>
                  <span className="mb-1 block text-footnote font-semibold text-muted-foreground">
                    {t("features.ai.tasks.modelConfig", {
                      defaultValue: "پیکربندی مدل (AI Model Config)",
                    })}
                  </span>
                  <pre
                    className="max-h-48 overflow-auto rounded-control bg-night p-3 text-footnote text-night-foreground"
                    dir="ltr"
                  >
                    {JSON.stringify(result.ai_model_config, null, 2)}
                  </pre>
                </div>
              )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
