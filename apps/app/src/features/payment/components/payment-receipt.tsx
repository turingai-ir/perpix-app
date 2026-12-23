import { motion, useReducedMotion } from "motion/react";
import { CheckIcon, ClockIcon, XIcon } from "@animateicons/react/lucide";
import type { ReactNode } from "react";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";

type PaymentReceiptProps = {
  accent: "success" | "pending" | "failed";
  actions: ReactNode;
  description: ReactNode;
  rows: Array<{ label: string; value: ReactNode }>;
  title: string;
  trackingCode: string;
  trackingLabel: string;
};

const styles = {
  success: {
    icon: CheckIcon,
    color: "text-success",
    surface: "bg-success/12",
  },
  pending: {
    icon: ClockIcon,
    color: "text-warning",
    surface: "bg-warning/12",
  },
  failed: {
    icon: XIcon,
    color: "text-destructive",
    surface: "bg-destructive/12",
  },
};

export function PaymentReceipt(props: PaymentReceiptProps) {
  const reduceMotion = useReducedMotion();
  const stateStyle = styles[props.accent];
  const Icon = stateStyle.icon;

  return (
    <main className="flex min-h-dvh items-center justify-center px-inset pt-[calc(2rem+env(safe-area-inset-top))] pb-8">
      <motion.section
        initial={{
          opacity: 0,
          transform: reduceMotion ? "none" : "translateY(12px)",
        }}
        animate={{ opacity: 1, transform: "translateY(0)" }}
        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
        className="w-full max-w-lg"
      >
        <div className="mb-6 flex justify-center">
          <motion.div
            initial={{
              opacity: 0,
              transform: reduceMotion ? "none" : "scale(0.94)",
            }}
            animate={{ opacity: 1, transform: "scale(1)" }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className={`flex size-20 items-center justify-center rounded-overlay ${stateStyle.surface} ${stateStyle.color}`}
          >
            <Icon aria-hidden="true" className="size-9 stroke-[2.5]" />
          </motion.div>
        </div>
        <div className="mb-7 text-center">
          <Typography variant="title-1" render={<h1 />}>
            {props.title}
          </Typography>
          <p className="mx-auto mt-3 max-w-md leading-7 text-muted-foreground">
            {props.description}
          </p>
        </div>
        <Card className="mb-6 gap-0" padding="lg">
          <div className="flex flex-col gap-2 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm text-muted-foreground">
              {props.trackingLabel}
            </span>
            <bdi
              dir="ltr"
              className="font-mono text-sm font-semibold [overflow-wrap:anywhere]"
            >
              {props.trackingCode}
            </bdi>
          </div>
          <div className="space-y-4 pt-4">
            {props.rows.map((row, index) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-4"
              >
                <span
                  className={
                    index === props.rows.length - 1
                      ? "font-medium"
                      : "text-sm text-muted-foreground"
                  }
                >
                  {row.label}
                </span>
                <span
                  className={
                    index === props.rows.length - 1
                      ? `text-lg font-bold tabular-nums ${stateStyle.color}`
                      : "font-medium tabular-nums"
                  }
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </Card>
        <div className="space-y-2">{props.actions}</div>
      </motion.section>
    </main>
  );
}
