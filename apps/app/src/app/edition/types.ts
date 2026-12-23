import type { ComponentType } from "react";
import type { RouteObject } from "react-router";

import type {
  SchemaAiTaskResponse,
  SchemaSubscriptionKind,
} from "@/shared/api";

/** A place in the app that the menus link to. Labels are i18n keys. */
export type EditionNavItem = {
  key: string;
  href: string;
  label: string;
  Icon: ComponentType<{ "aria-hidden"?: boolean; className?: string }>;
  tone?: "neutral" | "image" | "video";
  badge?: string;
};

/**
 * What one build of the app contains. `package.json` "imports" picks the files of `web/` or `studio/` for
 * `#edition*`, so what an edition leaves out is not in its bundle at all (docs/EDITIONS.md).
 */
export type Edition = {
  sidebar: EditionNavItem[];
  /** Phone tabs, before the menu button. */
  tabs: EditionNavItem[];
  /** Screens a phone shows without a back button. */
  rootPaths: string[];
  hasTaskHistory: boolean;
  /** The plans its products use, the main one first. No other plan is shown or sold. */
  planKinds: [SchemaSubscriptionKind, ...SchemaSubscriptionKind[]];
  /** Where the "view" action of a finished AI task leads. */
  getTaskUrl: (task: SchemaAiTaskResponse, messageUuid: string) => string;
};

export type EditionRoutes = {
  /** Inside the app shell, signed in. */
  app: RouteObject[];
  /** Outside the shell. */
  standalone: RouteObject[];
};

export type EditionPreloads = {
  routes: Record<string, () => Promise<unknown>>;
  /** Paths warmed when the app is idle, in order. */
  idle: string[];
};
