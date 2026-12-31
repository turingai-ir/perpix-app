import {
  BookOpenIcon,
  DownloadIcon,
  RotateCcwIcon,
  SparklesIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";

interface CaptionWordToolsProps {
  downloading: boolean;
  onOpenDictionary: () => void;
  onClean: () => void;
  onDownload: () => void;
  onRestore?: () => void;
}

/** What can be done to all the words at once, above the list of them. */
export function CaptionWordTools({
  downloading,
  onOpenDictionary,
  onClean,
  onDownload,
  onRestore,
}: CaptionWordToolsProps) {
  const { t } = useAppTranslate();
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <Button size="sm" variant="outline" onClick={onClean}>
        <SparklesIcon aria-hidden />
        {t("features.studio.caption.cleanupAction")}
      </Button>
      <Button size="sm" variant="outline" onClick={onOpenDictionary}>
        <BookOpenIcon aria-hidden />
        {t("features.studio.caption.dictionary.open")}
      </Button>
      <Button
        size="sm"
        variant="outline"
        loading={downloading}
        onClick={onDownload}
      >
        <DownloadIcon aria-hidden />
        {t("features.studio.caption.downloadSrt")}
      </Button>
      {onRestore ? (
        <Button size="sm" variant="outline" onClick={onRestore}>
          <RotateCcwIcon aria-hidden />
          {t("features.studio.caption.restoreOriginal")}
        </Button>
      ) : null}
    </div>
  );
}
