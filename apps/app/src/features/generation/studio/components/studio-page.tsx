import { Activity } from "react";

import LoadingSection from "@/shared/components/loading-section";
import { GenerationHistoryError } from "../../components/generation-history-error";
import { StudioWorkspace } from "./studio-workspace";

/** The shell of both studios. The composer stays alive behind a loading history, so nothing typed is lost. */
export function StudioPage({
  page,
  ...workspace
}: Parameters<typeof StudioWorkspace>[0]) {
  const isHidden = page.isTaskLoading || Boolean(page.historyError);
  return (
    <div
      data-generation-studio={page.media}
      data-conversation={!page.shouldShowIntro || undefined}
      className="mx-auto flex min-h-full w-full max-w-4xl min-w-0 flex-col px-2 pt-[max(env(safe-area-inset-top),0.5rem)] sm:px-6"
    >
      {page.isTaskLoading ? (
        <div className="flex min-h-64 w-full items-center justify-center">
          <LoadingSection variant="studio" />
        </div>
      ) : null}
      {page.historyError ? (
        <GenerationHistoryError
          kind={page.historyError}
          isRetrying={page.isRetryingHistory}
          newConversationPath={page.newConversationPath}
          onRetry={page.retryHistory}
        />
      ) : null}
      <Activity mode={isHidden ? "hidden" : "visible"}>
        <StudioWorkspace page={page} {...workspace} />
      </Activity>
    </div>
  );
}
