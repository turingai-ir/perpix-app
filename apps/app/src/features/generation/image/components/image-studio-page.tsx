import type { FC } from "react";
import { useParams } from "react-router";

import { useAppTranslate } from "@/shared/hooks";
import { StudioFeed } from "../../studio/components/feed";
import { StudioPage } from "../../studio/components/studio-page";
import { useStudioPage } from "../../studio/hooks/use-studio-page";
import { getOutputFiles } from "../../studio/model/message-media";
import { useImageComparison } from "../hooks/use-image-comparison";
import { ImageComparison } from "./image-comparison";
import { ImageGenerationPlaceholder } from "./image-generation-placeholder";
import { ImageResultCard } from "./result-card";

const GenerationImageSession: FC = () => {
  const { t } = useAppTranslate();
  const page = useStudioPage("IMAGE");
  const comparison = useImageComparison();

  // Pictures are numbered through the whole conversation.
  const offsets = new Map<string, number>();
  let count = 0;
  for (const message of page.displayedMessages) {
    offsets.set(message.uuid, count);
    count += getOutputFiles("IMAGE", message).length;
  }

  return (
    <StudioPage
      page={page}
      feed={
        <StudioFeed
          page={page}
          renderPlaceholder={({ aspectRatio, prompt }) => (
            <ImageGenerationPlaceholder
              label={t("pages.generation.image.generationLoading.content")}
              prompt={prompt}
              aspectRatio={aspectRatio ?? "1:1"}
            />
          )}
          renderResult={({ files, message, requestMessage }) => (
            <ImageResultCard
              images={files}
              imageIndexOffset={offsets.get(message.uuid)}
              message={message}
              requestMessage={requestMessage}
              nextSteps={page.nextSteps}
              resolveRequest={page.resolveMessageRequest}
              comparison={comparison}
              disabled={page.isBusy}
            />
          )}
        />
      }
      aboveComposer={
        <ImageComparison
          items={comparison.items}
          onClear={comparison.clear}
          onRemove={comparison.remove}
        />
      }
    />
  );
};

export const GenerationImagePage: FC = () => {
  const { chatId } = useParams<{ chatId?: string }>();
  return <GenerationImageSession key={chatId ?? "new"} />;
};

export default GenerationImagePage;
