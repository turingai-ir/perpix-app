import { List, ListSwitch } from "@perpix/ui/components/list";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@perpix/ui/components/sheet";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { useBackDismiss } from "@/shared/hooks/use-back-dismiss";
import { formatCount } from "@/shared/utils/persian-format";
import { microphoneChoices } from "./microphones";
import { COUNTDOWNS, type PrompterSettings } from "./prompter-settings";

interface CameraSettingsProps {
  open: boolean;
  onClose: () => void;
  settings: PrompterSettings;
  onChange: (patch: Partial<PrompterSettings>) => void;
  microphones: MediaDeviceInfo[];
}

/** How the next part is recorded. A sheet of its own, so the camera screen stays calm. */
export function CameraSettings({
  open,
  onClose,
  settings,
  onChange,
  microphones,
}: CameraSettingsProps) {
  const { t } = useAppTranslate();
  const key = (name: string, values?: Record<string, string>) =>
    t(`features.studio.recorder.${name}`, values);
  const choices = microphoneChoices(microphones);
  useBackDismiss(open, onClose);

  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      {/* Opaque and with no scrim: nothing blurs or dims the live picture. */}
      <SheetContent
        variant="flat"
        scrim={false}
        closeLabel={t("features.studio.close")}
        className="max-h-[85dvh]"
      >
        <SheetHeader>
          <SheetTitle>{key("settings")}</SheetTitle>
        </SheetHeader>
        <SheetBody>
          <div className="flex flex-col gap-block">
            <div className="flex flex-col gap-2">
              <Typography render={<span />} variant="subhead">
                {key("countdown")}
              </Typography>
              <ToggleGroup
                aria-label={key("countdown")}
                className="w-full"
                value={[String(settings.countdown)]}
                onValueChange={([next]) => {
                  const countdown = COUNTDOWNS.find((n) => String(n) === next);
                  if (countdown !== undefined) onChange({ countdown });
                }}
              >
                {COUNTDOWNS.map((value) => (
                  <ToggleGroupItem
                    key={value}
                    value={String(value)}
                    className="flex-1"
                  >
                    {value === 0
                      ? key("countdownOff")
                      : key("countdownValue", { count: formatCount(value) })}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
            <List variant="flat">
              <ListSwitch
                description={key("mirrorHint")}
                checked={settings.mirrorSelfie}
                onCheckedChange={(mirrorSelfie) => onChange({ mirrorSelfie })}
              >
                {key("mirror")}
              </ListSwitch>
              <ListSwitch
                description={key("guidesHint")}
                checked={settings.guides}
                onCheckedChange={(guides) => onChange({ guides })}
              >
                {key("guides")}
              </ListSwitch>
            </List>
            {choices.length > 1 ? (
              <div className="flex flex-col gap-2">
                <Typography render={<span />} variant="subhead">
                  {key("mic")}
                </Typography>
                <ToggleGroup
                  aria-label={key("mic")}
                  orientation="vertical"
                  className="w-full"
                  value={[settings.micId ?? ""]}
                  onValueChange={([next]) => {
                    if (next) onChange({ micId: next });
                  }}
                >
                  {choices.map(({ deviceId, label }) => (
                    <ToggleGroupItem key={deviceId} value={deviceId}>
                      <span dir="auto" className="truncate">
                        {label ?? key("ownMic")}
                      </span>
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>
            ) : null}
          </div>
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}
