import { useRef, useState, type FC, type KeyboardEvent } from "react";
import { ImagePlusIcon, SendIcon, XIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Textarea } from "@perpix/ui/components/textarea";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

import { useObjectUrl } from "../hooks/use-object-url";
import { PHOTO_TYPES, canSend, photoProblem } from "../model/chat";

const PROBLEMS = {
  type: "pages.support.photoType",
  size: "pages.support.photoSize",
} as const;

export const Composer: FC<{
  onSend: (text: string, photo: File | null) => void;
}> = ({ onSend }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [problem, setProblem] = useState<keyof typeof PROBLEMS | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const preview = useObjectUrl(photo);
  const ready = canSend(text, photo !== null);

  const pick = (file: File | undefined) => {
    if (!file) return;
    const found = photoProblem(file);
    setProblem(found);
    if (!found) setPhoto(file);
  };

  const submit = () => {
    if (!ready) return;
    onSend(text, photo);
    setText("");
    setPhoto(null);
    setProblem(null);
  };

  // A keyboard with Shift sends on Enter; on a phone, Enter is a new line.
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    event.preventDefault();
    submit();
  };

  return (
    <form
      className="sticky bottom-2 z-10 flex flex-col gap-2 rounded-control border glass p-2"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      {problem ? (
        <p role="alert" className="px-2 text-footnote text-destructive">
          {t(PROBLEMS[problem])}
        </p>
      ) : null}
      {preview ? (
        <div className="relative self-start">
          <img
            src={preview}
            alt={t("pages.support.photo")}
            className="size-20 rounded-control object-cover"
          />
          <Button
            variant="clear"
            size="icon-sm"
            className="absolute end-0 top-0"
            aria-label={t("pages.support.removePhoto")}
            onClick={() => setPhoto(null)}
          >
            <XIcon aria-hidden />
          </Button>
        </div>
      ) : null}
      <div className="flex items-end gap-2">
        <input
          ref={picker}
          type="file"
          accept={PHOTO_TYPES.join(",")}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(event) => {
            pick(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <Button
          variant="plain"
          size="icon"
          aria-label={t("pages.support.addPhoto")}
          onClick={() => picker.current?.click()}
        >
          <ImagePlusIcon aria-hidden />
        </Button>
        <Textarea
          variant="plain"
          size="sm"
          resize="none"
          rows={1}
          autoResize
          dir="auto"
          value={text}
          maxLength={4000}
          aria-label={t("pages.support.message")}
          placeholder={t("pages.support.message")}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <Button
          type="submit"
          variant="tinted"
          size="icon"
          disabled={!ready}
          aria-label={t("pages.support.send")}
        >
          <SendIcon aria-hidden />
        </Button>
      </div>
    </form>
  );
};
