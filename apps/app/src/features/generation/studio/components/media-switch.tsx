import { useNavigate } from "react-router";
import { ImageIcon, VideoIcon } from "@animateicons/react/lucide";

import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import type { DynamicConfigForm } from "@/features/dynamic-config";
import { useAppTranslate } from "@/shared/hooks";
import { getSwitchParams } from "../model/media-switch";
import type { StudioMedia } from "../model/templates";

const STUDIOS = [
  {
    media: "IMAGE",
    path: APP_ROUTES_KEY.generation.image.path,
    Icon: ImageIcon,
  },
  {
    media: "VIDEO",
    path: APP_ROUTES_KEY.generation.video.path,
    Icon: VideoIcon,
  },
] as const;

/** Photo or video. The prompt and the pictures come along to the other one. */
export function MediaSwitch({
  media,
  dynamicForm,
  disabled,
}: {
  media: StudioMedia;
  dynamicForm: DynamicConfigForm;
  disabled?: boolean;
}) {
  const { t } = useAppTranslate();
  const navigate = useNavigate();
  return (
    <ToggleGroup
      value={[media]}
      disabled={disabled}
      aria-label={t("pages.generation.studio.mediaSwitch")}
      onValueChange={([next]) => {
        const target = STUDIOS.find((studio) => studio.media === next);
        if (!target || target.media === media) return;
        const params = getSwitchParams(dynamicForm.getValues()).toString();
        void navigate(params ? `${target.path}?${params}` : target.path);
      }}
    >
      {STUDIOS.map(({ media: value, Icon }) => (
        <ToggleGroupItem key={value} value={value}>
          <Icon aria-hidden="true" />
          {/* A phone has room for the two icons and the button, not for the words as well. */}
          <span className="sr-only sm:not-sr-only">
            {t(value === "IMAGE" ? "common.image" : "common.video")}
          </span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
