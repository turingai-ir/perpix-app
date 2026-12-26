import { Input } from "@perpix/ui/components/input";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import type { OrderChannel } from "../../storage/brand-kit";
import { channelOf, type ReadyForm } from "./use-ready-form";

const CHANNELS: readonly OrderChannel[] = [
  "dm",
  "whatsapp",
  "bale",
  "rubika",
  "phone",
];

/** What stays the same in every video: the page, how to order, and how it is sent. */
export function ShopFields({ form }: { form: ReadyForm }) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);
  const channel = channelOf(form.draft);
  const fault = (name: "handle" | "contact") =>
    form.error === name ? key(`errors.${name}`) : undefined;

  return (
    <>
      <Typography variant="subhead">{key("channel")}</Typography>
      <ToggleGroup
        variant="default"
        className="flex-wrap rounded-overlay"
        aria-label={key("channel")}
        value={[channel]}
        onValueChange={(value) => {
          const next = CHANNELS.find((item) => item === value[0]);
          if (next) form.patch({ order: { channel: next } });
        }}
      >
        {CHANNELS.map((item) => (
          <ToggleGroupItem key={item} value={item}>
            {key(`channels.${item}`)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {channel === "dm" ? null : (
        <Input
          label={key(`contact.${channel}`)}
          dir="ltr"
          maxLength={40}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="done"
          value={form.draft.order?.contact ?? ""}
          error={Boolean(fault("contact"))}
          errorText={fault("contact")}
          onChange={(event) =>
            form.patch({ order: { channel, contact: event.target.value } })
          }
        />
      )}
      <Input
        label={key("handle")}
        dir="ltr"
        placeholder="@yourshop"
        maxLength={60}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="done"
        value={form.draft.handle ?? ""}
        error={Boolean(fault("handle"))}
        errorText={fault("handle")}
        onChange={(event) => form.patch({ handle: event.target.value })}
      />
      <Input
        label={key("delivery")}
        dir="auto"
        placeholder={key("deliveryHint")}
        maxLength={60}
        autoComplete="off"
        enterKeyHint="done"
        value={form.draft.delivery ?? ""}
        onChange={(event) => form.patch({ delivery: event.target.value })}
      />
    </>
  );
}
