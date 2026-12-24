import {
  CircleAlertIcon,
  AudioLinesIcon,
  ImageIcon as ImageIcon,
  VideoIcon,
  XIcon,
} from "@animateicons/react/lucide";
import type { FC } from "react";

import { useAppTranslate } from "@/shared/hooks";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@/shared/lib/utils";
import { APP_I18_KEYS } from "@/shared/i18n";

import type { MediaPreviewType } from "../model/types";

export const EmptyMediaPreview: FC<{ previewType?: MediaPreviewType }> = ({
  previewType = "image",
}) => (
  <div className="flex flex-col items-center justify-center gap-1 text-muted-foreground">
    {previewType === "video" ? (
      <VideoIcon className="h-6 w-6 opacity-40" />
    ) : previewType === "audio" ? (
      <AudioLinesIcon className="h-6 w-6 opacity-40" />
    ) : (
      <ImageIcon className="h-6 w-6 opacity-40" />
    )}
  </div>
);

export const ErrorPreview: FC<{ label: string; className?: string }> = ({
  label,
  className,
}) => (
  <div
    className={cn(
      "flex flex-col items-center justify-center gap-1 p-2 text-center",
      className,
    )}
  >
    <CircleAlertIcon className="h-5 w-5" />
    <span className="text-caption whitespace-normal">{label}</span>
  </div>
);

export const DeleteButton: FC<{
  onClick: () => void;
  label?: string;
  variant?: "default" | "strong";
}> = ({ onClick, label, variant = "default" }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <button
      type="button"
      aria-label={label ?? t("features.mediaUploader.actions.remove")}
      className={cn(
        "absolute end-1 top-1 z-20 flex size-8 cursor-pointer items-center justify-center rounded-full outline-none after:absolute after:-inset-1.5 after:content-[''] focus-visible:ring-2 focus-visible:ring-night-foreground",
        variant === "strong" ? "bg-destructive" : "bg-destructive/80",
      )}
      onClick={onClick}
      {...iconAnimationProps()}
    >
      <XIcon aria-hidden="true" className="size-4 text-background" />
    </button>
  );
};
