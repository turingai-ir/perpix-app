import { Button } from "@perpix/ui/components/button";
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

const CTA_SUGGESTIONS = [
  "limited",
  "freeShipping",
  "fastOrder",
  "dmPrice",
] as const;

/** What stays the same in every video: order channel, contact, page handle, shop name, CTA and delivery. */
export function ShopFields({ form }: { form: ReadyForm }) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);
  const channel = channelOf(form.draft);
  const fault = (name: "handle" | "contact") =>
    form.error === name ? key(`errors.${name}`) : undefined;

  return (
    <section
      aria-label={key("shop")}
      className="flex flex-col gap-group rounded-card glass-flat p-inset"
    >
      <h3 className="text-subhead font-semibold">{key("shop")}</h3>

      <div className="flex flex-col gap-2">
        <Typography variant="footnote" weight="medium">
          {key("channel")}
        </Typography>
        <ToggleGroup
          variant="default"
          className="grid w-full grid-cols-3 rounded-card *:min-w-0 sm:grid-cols-5"
          aria-label={key("channel")}
          value={[channel]}
          onValueChange={(value) => {
            const next = CHANNELS.find((item) => item === value[0]);
            if (next) form.patch({ order: { channel: next } });
          }}
        >
          {CHANNELS.map((item) => (
            <ToggleGroupItem key={item} value={item} className="justify-center">
              {key(`channels.${item}`)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {channel === "dm" ? null : (
        <Input
          label={key(`contact.${channel}`)}
          dir="ltr"
          inputMode={channel === "phone" || channel === "whatsapp" ? "tel" : "text"}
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

      <div className="grid grid-cols-1 items-start gap-group *:min-w-0 sm:grid-cols-2">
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
          label={key("shopName")}
          dir="auto"
          placeholder={key("shopNameHint")}
          maxLength={60}
          autoComplete="off"
          enterKeyHint="done"
          value={form.draft.shopName ?? ""}
          onChange={(event) => form.patch({ shopName: event.target.value })}
        />
      </div>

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

      <div className="flex flex-col gap-2">
        <Input
          label={key("ctaText")}
          dir="auto"
          placeholder={key(`orderLine.${channel}`)}
          maxLength={60}
          autoComplete="off"
          enterKeyHint="done"
          value={form.draft.ctaText ?? ""}
          onChange={(event) => form.patch({ ctaText: event.target.value })}
        />
        <div className="flex flex-wrap gap-1">
          {CTA_SUGGESTIONS.map((id) => {
            const text = key(`ctaSuggestions.${id}`);
            const active = form.draft.ctaText === text;
            return (
              <Button
                key={id}
                size="xs"
                shape="pill"
                variant="subtle"
                aria-pressed={active}
                onClick={() => form.patch({ ctaText: active ? undefined : text })}
              >
                {text}
              </Button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
