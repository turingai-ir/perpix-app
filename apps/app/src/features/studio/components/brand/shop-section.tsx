import { useState } from "react";

import { Button } from "@perpix/ui/components/button";
import { List, ListSwitch } from "@perpix/ui/components/list";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { LookFields } from "./look-fields";
import { ShopFields } from "./shop-fields";
import { channelOf, type ReadyForm } from "./use-ready-form";

interface ShopSectionProps {
  form: ReadyForm;
  /** A shop is saved, so it can be removed. */
  saved: boolean;
  onRemove: () => void;
  /** Whether the captions take the look; null when there is nothing to choose. */
  captions: boolean | null;
  onCaptions: (on: boolean) => void;
}

/** The shop, asked once: later it is one line with a way to change it. */
export function ShopSection({
  form,
  saved,
  onRemove,
  captions,
  onCaptions,
}: ShopSectionProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);
  const [looking, setLooking] = useState(false);
  const { draft, editingShop } = form;
  const channel = channelOf(draft);
  const summary = [
    key(`channels.${channel}`),
    draft.order?.contact,
    draft.handle,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section aria-label={key("shop")} className="flex flex-col gap-group">
      <div className="flex min-h-touch items-center justify-between gap-3">
        <h3 className="text-subhead font-semibold">{key("shop")}</h3>
        {editingShop ? null : (
          <Button variant="plain" shape="pill" onClick={form.editShop}>
            {key("editShop")}
          </Button>
        )}
      </div>
      {editingShop ? (
        <>
          <ShopFields form={form} />
          <Button
            variant="subtle"
            shape="pill"
            aria-expanded={looking}
            onClick={() => setLooking(!looking)}
          >
            {key("look")}
          </Button>
          {looking ? <LookFields form={form} /> : null}
          {saved ? (
            <Button
              variant="plain"
              shape="pill"
              className="self-center text-destructive"
              onClick={onRemove}
            >
              {key("remove")}
            </Button>
          ) : null}
        </>
      ) : (
        <Typography variant="footnote" tone="muted">
          {summary}
        </Typography>
      )}
      {captions === null ? null : (
        <List variant="subtle">
          <ListSwitch checked={captions} onCheckedChange={onCaptions}>
            {key("putCaptions")}
          </ListSwitch>
        </List>
      )}
    </section>
  );
}
