import type { FC } from "react";
import { useParams } from "react-router";

import { StudioFeed } from "../../studio/components/feed";
import { StudioPage } from "../../studio/components/studio-page";
import { VideoResult } from "../../studio/components/video-result";
import { useStudioPage } from "../../studio/hooks/use-studio-page";
import { VideoGenerationPortal } from "./generation-portal";

const GenerationVideoSession: FC = () => {
  const page = useStudioPage("VIDEO");
  return (
    <StudioPage
      page={page}
      feed={
        <StudioFeed
          page={page}
          renderPlaceholder={({ aspectRatio }) => (
            <VideoGenerationPortal aspectRatio={aspectRatio ?? "16:9"} />
          )}
          renderResult={({ files, message, requestMessage }) => (
            <VideoResult
              files={files}
              message={message}
              requestMessage={requestMessage}
              nextSteps={page.nextSteps}
              resolveRequest={page.resolveMessageRequest}
              disabled={page.isBusy}
            />
          )}
        />
      }
    />
  );
};

export const GenerationVideoPage: FC = () => {
  const { chatId } = useParams<{ chatId?: string }>();
  return <GenerationVideoSession key={chatId ?? "new"} />;
};

export default GenerationVideoPage;
