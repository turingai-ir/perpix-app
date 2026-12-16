import { Activity, type FC } from "react";
import { useParams } from "react-router";

import { GenerationVideoChats, GenerationVideoPromptBox } from "./index";
import { VideoBrandCinema } from "./brand-cinema";
import { GenerationHistoryError } from "../../components/generation-history-error";
import { GenerationFocusState } from "../../components/generation-focus-state";
import { useVideoStudio } from "../hooks/use-video-studio";
import LoadingSection from "@/shared/components/loading-section";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { SubscriptionNudge } from "@/features/pricing";
import { useLockedModelCount } from "../../hooks/use-locked-model-count";

const GenerationVideoSession: FC = () => {
  const {
    t,
    focusPhase,
    lastTaskStatus,
    displayedMessages,
    failedRequest,
    handleForm,
    handleRetry,
    historyError,
    isRetryingHistory,
    retryHistory,
    isBusy,
    isReviewing,
    isTaskLoading,
    lastAssistantMessage,
    lastTaskMessage,
    optimisticTurn,
    shouldShowIntro,
    successfulMessageClearKey,
  } = useVideoStudio();
  const lockedCount = useLockedModelCount(["VIDEO"]);

  return (
    <main className="relative isolate flex h-[calc(100dvh-72px)] min-h-140 w-full min-w-0 flex-col overflow-hidden overscroll-y-contain p-3 text-foreground [-webkit-tap-highlight-color:transparent] max-[950px]:h-auto max-[950px]:min-h-[calc(100dvh-72px)] max-[950px]:overflow-visible max-[950px]:p-2.5">
      {isTaskLoading ? (
        <div className="flex min-h-64 w-full items-center justify-center">
          <LoadingSection variant="studio" />
        </div>
      ) : null}

      {historyError ? (
        <GenerationHistoryError
          kind={historyError}
          isRetrying={isRetryingHistory}
          newConversationPath={APP_ROUTES_KEY.generation.video.path}
          onRetry={retryHistory}
        />
      ) : null}
      <Activity mode={isTaskLoading || historyError ? "hidden" : "visible"}>
        <div className="relative z-1 mx-auto grid min-h-0 w-full max-w-none grid-cols-[minmax(0,1fr)_minmax(360px,410px)] grid-rows-[minmax(0,1fr)] items-stretch gap-3 [direction:ltr] *:[direction:rtl] max-[950px]:flex max-[950px]:flex-col max-[950px]:[direction:rtl]">
          <section
            aria-label={t("pages.generation.video.studio.timelineLabel")}
            className="col-start-1 row-start-1 min-h-0 w-full max-w-none overflow-y-auto rounded-card glass-flat p-inset max-[950px]:order-1 max-[950px]:min-h-60 max-[950px]:overflow-visible max-[950px]:data-[empty=true]:hidden"
            data-empty={shouldShowIntro}
          >
            <GenerationVideoChats
              isRetrying={isBusy}
              messages={displayedMessages}
              onRetry={handleRetry}
              optimisticTurn={optimisticTurn}
            />

            <SubscriptionNudge
              kind="core"
              className="mt-3"
              message={
                lastTaskStatus === "SUCCESS" && !isBusy && lockedCount
                  ? t("common.nudgeAfterSuccess", {
                      count: lockedCount.toLocaleString("fa-IR"),
                    })
                  : null
              }
            />
          </section>
          {shouldShowIntro ? (
            <div
              data-generation-intro
              className="pointer-events-none z-1 col-start-1 row-start-1 flex w-full max-w-250 animate-intro-enter flex-col items-center justify-center gap-2 self-center justify-self-center px-4 pt-3 pb-5 text-center motion-reduce:animate-none max-[950px]:order-[-2] max-[950px]:px-2"
            >
              <VideoBrandCinema />
              <h1 className="text-[clamp(23px,2vw,30px)] leading-tight font-bold tracking-tight">
                {t("pages.generation.video.studio.heroTitle")}
              </h1>
              <p className="max-w-147 text-subhead leading-[1.8] text-muted-foreground">
                {t("pages.generation.video.studio.heroDescription")}
              </p>
              <SubscriptionNudge
                kind="core"
                message={
                  lockedCount
                    ? t("common.nudgeGeneration", {
                        count: lockedCount.toLocaleString("fa-IR"),
                      })
                    : null
                }
              />
            </div>
          ) : null}
          <div
            className="relative z-20 col-start-2 row-start-1 m-0 flex min-h-0 w-full flex-col overflow-hidden p-0 *:shrink-0 max-[950px]:order-[-1] max-[950px]:overflow-visible [&>[data-generation-composer-card]]:min-h-0 [&>[data-generation-composer-card]]:flex-1"
            data-generation-composer
          >
            {isBusy && !isReviewing ? (
              <GenerationFocusState phase={focusPhase} media="video" />
            ) : null}
            <GenerationVideoPromptBox
              failedRequest={failedRequest}
              isLoading={isBusy}
              lastMessageConfig={
                lastTaskMessage?.ai_model_config ??
                lastAssistantMessage?.ai_model_config
              }
              lastMessageModelUuid={
                lastTaskMessage?.ai_model_uuid ??
                lastAssistantMessage?.ai_model_uuid
              }
              lastMessageStatus={lastTaskStatus}
              onSubmit={handleForm}
              successfulMessageClearKey={successfulMessageClearKey}
            />
          </div>
        </div>
      </Activity>
    </main>
  );
};

export const GenerationVideoPage: FC = () => {
  const { chatId } = useParams<{ chatId?: string }>();

  return <GenerationVideoSession key={chatId ?? "new"} />;
};

export default GenerationVideoPage;
