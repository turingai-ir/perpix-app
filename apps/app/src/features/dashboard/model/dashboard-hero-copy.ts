import type {
  SchemaAiTaskResponse,
  SchemaFileManagerUserFilesResponse,
  SchemaUserSubscriptionResponse,
} from "@/shared/api";

type DashboardFile = SchemaFileManagerUserFilesResponse["files"][number];

export type SmartTitleKey =
  | "offline"
  | "workingVideo"
  | "workingImage"
  | "working"
  | "recentFailed"
  | "justFinished"
  | "expiringToday"
  | "expiringSoon"
  | "freeEmptyBalance"
  | "paidLowBalance"
  | "freeLowBalance"
  | "paidNew"
  | "firstTime"
  | "firstResult"
  | "captionCreator"
  | "inactiveReturn"
  | "activeToday"
  | "powerCreator"
  | "videoCreator"
  | "imageCreator"
  | "lateNight"
  | "weekend"
  | "paid"
  | "ready";

interface ResolveSmartTitleInput {
  isOnline: boolean;
  isWorking: boolean;
  isPaidPlan: boolean;
  hasCaptionPlan: boolean;
  isWalletLoading: boolean;
  balanceUsdmicro: number;
  daysRemaining: number | null;
  tasks: readonly SchemaAiTaskResponse[];
  files: readonly DashboardFile[];
  captionSubscription?: SchemaUserSubscriptionResponse;
  now?: Date;
}

const LOW_BALANCE_USDMICRO = 100_000;
const JUST_FINISHED_MS = 15 * 60_000;
const INACTIVE_MS = 7 * 86_400_000;
const TODAY_MS = 24 * 60 * 60_000;

export function resolveSmartTitleKey({
  isOnline,
  isWorking,
  isPaidPlan,
  hasCaptionPlan,
  isWalletLoading,
  balanceUsdmicro,
  daysRemaining,
  tasks,
  files,
  now = new Date(),
}: ResolveSmartTitleInput): SmartTitleKey {
  if (!isOnline) return "offline";

  const latestTask = tasks[0];
  const latestMessage = latestTask?.messages[latestTask.messages.length - 1];
  const latestType = latestTask?.task_type;

  if (isWorking) {
    if (latestType === "VIDEO") return "workingVideo";
    if (latestType === "IMAGE") return "workingImage";
    return "working";
  }

  if (latestMessage?.task_status === "FAILED") return "recentFailed";

  const latestTaskAge = latestTask?.updated_at
    ? now.getTime() - new Date(latestTask.updated_at).getTime()
    : null;
  if (
    latestTaskAge !== null &&
    latestTaskAge >= 0 &&
    latestTaskAge <= JUST_FINISHED_MS &&
    latestMessage?.task_status === "SUCCESS"
  ) {
    return "justFinished";
  }

  if (isPaidPlan && daysRemaining === 1) return "expiringToday";
  if (isPaidPlan && daysRemaining !== null && daysRemaining <= 5) {
    return "expiringSoon";
  }

  if (!isWalletLoading && balanceUsdmicro <= 0 && !isPaidPlan) {
    return "freeEmptyBalance";
  }
  if (!isWalletLoading && balanceUsdmicro > 0 && balanceUsdmicro < LOW_BALANCE_USDMICRO) {
    return isPaidPlan ? "paidLowBalance" : "freeLowBalance";
  }

  const hasActivity = tasks.length > 0 || files.length > 0;
  if (isPaidPlan && !hasActivity) return "paidNew";
  if (!hasActivity) return "firstTime";
  if (files.length === 1 && tasks.length <= 1) return "firstResult";
  if (hasCaptionPlan) return "captionCreator";

  if (latestTaskAge !== null && latestTaskAge >= INACTIVE_MS) {
    return "inactiveReturn";
  }
  if (latestTaskAge !== null && latestTaskAge >= 0 && latestTaskAge <= TODAY_MS) {
    return "activeToday";
  }
  if (files.length >= 6) return "powerCreator";
  if (latestType === "VIDEO") return "videoCreator";
  if (latestType === "IMAGE") return "imageCreator";

  const hour = now.getHours();
  if (hour >= 0 && hour < 5) return "lateNight";
  const day = now.getDay();
  if (day === 4 || day === 5) return "weekend";

  return isPaidPlan ? "paid" : "ready";
}
