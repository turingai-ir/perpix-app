import type { ReactNode } from "react";

import { useAppTranslate } from "@/shared/hooks";
import type { SchemaAiTaskMessageResponse } from "@/shared/api";
import { GenerationFailure } from "../../components/generation-failure";
import type { StudioPageState } from "../hooks/use-studio-page";
import { FeedAnswer } from "./feed-answer";
import { RequestSummary } from "./request-summary";
import { getReferenceImages } from "../model/message-media";

export interface StudioFeedProps {
  page: StudioPageState;
  renderResult: (input: {
    files: string[];
    message: SchemaAiTaskMessageResponse;
    requestMessage?: SchemaAiTaskMessageResponse;
  }) => ReactNode;
  renderPlaceholder: (input: {
    aspectRatio?: string;
    prompt: string;
  }) => ReactNode;
}

const ratioOf = (
  config: Readonly<Record<string, unknown>> | null | undefined,
) =>
  typeof config?.aspect_ratio === "string" ? config.aspect_ratio : undefined;

/** Answers sit across from the requests: left, in Persian. */
const ANSWER_SIDE = "flex w-full flex-col items-end";

/** The conversation: each request, and under it what came of it. */
export function StudioFeed({
  page,
  renderResult,
  renderPlaceholder,
}: StudioFeedProps) {
  const { t } = useAppTranslate();
  const { displayedMessages, optimisticTurn, media } = page;
  let request: SchemaAiTaskMessageResponse | undefined;

  return (
    <>
      {displayedMessages.map((message) => {
        if (message.role === "USER") {
          request = message;
          return (
            <div key={message.uuid} id={message.uuid} className="w-full">
              <RequestSummary
                prompt={
                  message.message ??
                  String(message.ai_model_config?.prompt ?? "")
                }
                referenceImages={getReferenceImages(message.ai_model_config)}
              />
            </div>
          );
        }
        if (message.role !== "ASSISTANT") return null;
        return (
          <div
            key={message.uuid}
            id={message.uuid}
            data-message-role="assistant"
            className={ANSWER_SIDE}
          >
            <FeedAnswer
              page={page}
              message={message}
              requestMessage={request}
              renderResult={renderResult}
              placeholder={renderPlaceholder({
                aspectRatio: ratioOf(message.ai_model_config),
                prompt: String(message.ai_model_config?.prompt ?? ""),
              })}
            />
          </div>
        );
      })}
      {optimisticTurn ? (
        <div
          className="flex w-full flex-col gap-section"
          data-client-attempt={optimisticTurn.clientAttemptId}
        >
          <RequestSummary
            prompt={optimisticTurn.snapshot.prompt}
            referenceImages={getReferenceImages(optimisticTurn.snapshot.config)}
          />
          <div data-message-role="assistant" className={ANSWER_SIDE}>
            {optimisticTurn.status === "failed" ? (
              <GenerationFailure
                title={t("pages.generation.image.chat.sendFailed")}
                description={t(
                  media === "IMAGE"
                    ? "pages.generation.image.chat.sendFailedHint"
                    : "pages.generation.video.studio.sendFailedHint",
                )}
                retryLabel={t("pages.generation.image.chat.retry")}
                isRetrying={page.isBusy}
              />
            ) : (
              renderPlaceholder({
                aspectRatio: ratioOf(optimisticTurn.snapshot.config),
                prompt: optimisticTurn.snapshot.prompt,
              })
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
