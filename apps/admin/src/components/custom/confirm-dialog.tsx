import * as React from "react";
import { TriangleAlertIcon } from "@animateicons/react/lucide";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@perpix/ui/components/alert-dialog";
import { Button } from "@perpix/ui/components/button";
import { Field, FieldLabel } from "@perpix/ui/components/field";
import { IconWell } from "@perpix/ui/components/icon-well";
import { Input } from "@perpix/ui/components/input";
import { useAppTranslate } from "@/hooks";

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "destructive" | "default";
  isLoading?: boolean;
  requiresReason?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  confirmRequirement?: {
    requiredText: string;
    promptLabel: string;
    placeholder?: string;
  };
  onConfirm: (params: { reason?: string; confirmationInput?: string }) => void;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmText,
  cancelText,
  variant = "default",
  isLoading = false,
  requiresReason = false,
  reasonLabel,
  reasonPlaceholder,
  confirmRequirement,
  onConfirm,
}: ConfirmDialogProps) {
  const { t } = useAppTranslate();
  const [reason, setReason] = React.useState("");
  const [confirmationInput, setConfirmationInput] = React.useState("");

  const [prevOpen, setPrevOpen] = React.useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (!open) {
      setReason("");
      setConfirmationInput("");
    }
  }

  const isRequirementSatisfied = confirmRequirement
    ? confirmationInput.trim() === confirmRequirement.requiredText.trim()
    : true;

  const handleConfirm = () => {
    if (!isRequirementSatisfied || isLoading) return;
    onConfirm({
      reason: requiresReason ? reason.trim() || undefined : undefined,
      confirmationInput: confirmationInput.trim() || undefined,
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent size="default">
        <AlertDialogHeader>
          {variant === "destructive" ? (
            <IconWell tone="destructive">
              <TriangleAlertIcon />
            </IconWell>
          ) : null}
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        {requiresReason ? (
          <Field>
            <FieldLabel>
              {reasonLabel ||
                t("common.confirmDialog.reasonLabel", {
                  defaultValue: "علت عملیات (اختیاری):",
                })}
            </FieldLabel>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                reasonPlaceholder ||
                t("common.confirmDialog.reasonPlaceholder", {
                  defaultValue: "توضیح مختصر در صورت نیاز...",
                })
              }
              disabled={isLoading}
            />
          </Field>
        ) : null}

        {confirmRequirement ? (
          <Field>
            <FieldLabel>{confirmRequirement.promptLabel}</FieldLabel>
            <Input
              dir="ltr"
              value={confirmationInput}
              onChange={(e) => setConfirmationInput(e.target.value)}
              placeholder={
                confirmRequirement.placeholder ||
                confirmRequirement.requiredText
              }
              className="text-center font-mono"
              disabled={isLoading}
            />
          </Field>
        ) : null}

        <AlertDialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isLoading}
            onClick={() => onOpenChange(false)}
          >
            {cancelText || t("common.cancel", { defaultValue: "انصراف" })}
          </Button>
          <Button
            type="button"
            variant={variant === "destructive" ? "destructive" : "tinted"}
            loading={isLoading}
            disabled={!isRequirementSatisfied || isLoading}
            onClick={handleConfirm}
          >
            {confirmText ||
              (variant === "destructive"
                ? t("common.confirmDialog.delete", { defaultValue: "حذف" })
                : t("common.confirmDialog.confirm", { defaultValue: "تأیید" }))}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
