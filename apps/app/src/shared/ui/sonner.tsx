"use client";

import { useAtomValue } from "jotai";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  LoaderCircleIcon,
} from "@animateicons/react/lucide";

import { cn } from "@/shared/lib/utils";
import { globalAtom } from "@/shared/state";

const Toaster = ({
  className,
  style,
  toastOptions,
  ...props
}: ToasterProps) => {
  const theme = useAtomValue(globalAtom).theme;

  return (
    <Sonner
      theme={theme}
      className={cn("toaster group", className)}
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <LoaderCircleIcon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--font-family": "var(--font-sans)",
          // Toasts are Liquid Glass chrome: the `glass` class paints the surface, so sonner's own
          // fills stay transparent and only the text colour carries the status.
          "--normal-bg": "transparent",
          "--normal-text": "var(--foreground)",
          "--normal-border": "var(--glass-edge-light)",
          "--success-bg": "transparent",
          "--success-text": "var(--success)",
          "--success-border": "var(--glass-edge-light)",
          "--error-bg": "transparent",
          "--error-text": "var(--destructive)",
          "--error-border": "var(--glass-edge-light)",
          "--warning-bg": "transparent",
          "--warning-text": "var(--warning)",
          "--warning-border": "var(--glass-edge-light)",
          "--info-bg": "transparent",
          "--info-text": "var(--foreground)",
          "--info-border": "var(--glass-edge-light)",
          "--border-radius": "var(--radius-card)",
          fontFamily: "var(--font-sans)",
          ...style,
        } as React.CSSProperties
      }
      toastOptions={{
        ...toastOptions,
        classNames: {
          ...toastOptions?.classNames,
          toast: cn("cn-toast glass", toastOptions?.classNames?.toast),
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
