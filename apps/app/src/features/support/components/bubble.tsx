import type { FC, ReactNode } from "react";

import { cn } from "@perpix/ui/lib/utils";

/** One side of a chat: the user's words lead, the team's answer from the other side. */
export const Bubble: FC<{
  mine: boolean;
  author: string;
  footer: ReactNode;
  children: ReactNode;
}> = ({ mine, author, footer, children }) => (
  <li
    className={cn(
      "flex max-w-[85%] min-w-0 flex-col gap-1 md:max-w-[70%]",
      mine ? "items-start self-start" : "items-end self-end",
    )}
  >
    <span className="sr-only">{author}</span>
    <div
      className={cn(
        "flex min-w-0 flex-col gap-2 rounded-control border px-3 py-2",
        mine
          ? "border-primary/25 bg-primary/10"
          : "glass-flat border-glass-edge-light",
      )}
    >
      {children}
    </div>
    <div className="px-1 text-caption text-muted-foreground">{footer}</div>
  </li>
);

export const BubbleText: FC<{ text: string }> = ({ text }) =>
  text ? (
    <p dir="auto" className="text-body wrap-anywhere whitespace-pre-wrap">
      {text}
    </p>
  ) : null;
