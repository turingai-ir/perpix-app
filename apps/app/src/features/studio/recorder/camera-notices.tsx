import { useAppTranslate } from "@/shared/hooks";

export type Notice =
  | "turned"
  | "notSaved"
  | "lowSpace"
  | "noSound"
  | "lowLight";

/** At most this many at once: the picture is what matters. */
const MOST = 2;

/** What is wrong right now, said over the picture and announced. */
export function CameraNotices({ notices }: { notices: readonly Notice[] }) {
  const { t } = useAppTranslate();
  return (
    <div aria-live="polite" className="flex flex-col items-center gap-group">
      {notices.slice(0, MOST).map((notice) => (
        <p
          key={notice}
          data-notice={notice}
          className="max-w-sm rounded-card glass-clear px-4 py-2 text-center text-footnote"
        >
          {t(`features.studio.recorder.${notice}`)}
        </p>
      ))}
    </div>
  );
}
