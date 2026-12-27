import type { ReactNode } from "react";

import { useAppTranslate } from "@/shared/hooks";
import type { SchemaAiTaskMessageResponse } from "@/shared/api";
import { GenerationFailure } from "../../components/generation-failure";
import { GenerationReview } from "../../components/generation-review";
import {
  getFailureTitleKey,
  isFailureFree,
  isUnderReview,
} from "../../model/failure-details";
import { getFailureHintKey } from "../../model/failure-hint";
import { isRetryableFailure } from "../../model/task-message-status";
import type { StudioPageState } from "../hooks/use-studio-page";
import { getOutputFiles } from "../model/message-media";
import type { StudioFeedProps } from "./feed";

interface FeedAnswerProps {
  page: StudioPageState;
  message: SchemaAiTaskMessageResponse;
  requestMessage?: SchemaAiTaskMessageResponse;
  renderResult: StudioFeedProps["renderResult"];
  placeholder: ReactNode;
}

/** One answer: the files, or that they are on the way, in review, or did not work out and why. */
export function FeedAnswer({
  page,
  message,
  requestMessage,
  renderResult,
  placeholder,
}: FeedAnswerProps) {
  const { t } = useAppTranslate();
  const files = getOutputFiles(page.media, message);
  const status = message.task_status;
  // SUCCESS is final: without files the provider produced nothing.
  const isFailed =
    status === "FAILED" || (status === "SUCCESS" && !files.length);

  if (isFailed) {
    const key = `pages.generation.${page.media === "IMAGE" ? "image" : "video"}.generationError`;
    const hintKey = getFailureHintKey(message.error);
    return (
      <GenerationFailure
        title={t(getFailureTitleKey(message) ?? `${key}.title`)}
        description={
          message.error?.message || message.message || t(`${key}.content`)
        }
        hint={hintKey ? t(hintKey) : undefined}
        notice={
          isFailureFree(message)
            ? t("common.generationFailure.notCharged")
            : undefined
        }
        isRetrying={page.isBusy}
        onRetry={
          message.ai_model_uuid && isRetryableFailure(message)
            ? () => void page.handleRetry(message)
            : undefined
        }
        retryLabel={t(`${key}.action`)}
        trackingCode={message.uuid}
      />
    );
  }
  if (isUnderReview(message)) {
    return <GenerationReview trackingCode={message.uuid} />;
  }
  if (files.length) return renderResult({ files, message, requestMessage });
  if (status === "PENDING" || status === "IN_PROGRESS") return placeholder;
  return message.message ? (
    <p dir="auto" className="text-body wrap-anywhere whitespace-pre-wrap">
      {message.message}
    </p>
  ) : null;
}
