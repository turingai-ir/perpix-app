export const CONTENT_GOALS = ["creator", "shop"] as const;
export type ContentGoal = (typeof CONTENT_GOALS)[number];

export const DEFAULT_CONTENT_GOAL: ContentGoal = "creator";

export const isContentGoal = (value: unknown): value is ContentGoal =>
  typeof value === "string" &&
  (CONTENT_GOALS as readonly string[]).includes(value);
