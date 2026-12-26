import { Input } from "@perpix/ui/components/input";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { useAppTranslate } from "@/shared/hooks";
import { percentOff } from "../../model/price";
import { CARD_LOOKS } from "./card-model";
import type { CardForm } from "./use-card-form";

const KINDS = ["price", "discount"] as const;

/** The fields of a price, a discount, an order strip or a page-name card. */
export function CardFields({
  form,
  adding,
}: {
  form: CardForm;
  /** A new card also asks how long it stays. */
  adding: boolean;
}) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.card.${name}`);
  const fault = (name: CardForm["error"]) =>
    form.error === name ? key(`errors.${name}`) : undefined;
  const percent = percentOff(
    form.content.oldPrice ?? 0,
    form.content.price ?? 0,
  );
  const numeric = {
    inputMode: "numeric",
    autoComplete: "off",
    enterKeyHint: "done",
  } as const;

  return (
    <>
      {form.variant === "order" ? (
        <>
          <Input
            label={key("orderHead")}
            dir="auto"
            maxLength={60}
            autoComplete="off"
            enterKeyHint="next"
            value={form.title}
            error={Boolean(fault("text"))}
            errorText={fault("text")}
            onChange={(event) => form.setTitle(event.target.value)}
          />
          <Input
            label={key("orderSub")}
            dir="auto"
            maxLength={120}
            autoComplete="off"
            enterKeyHint="next"
            value={form.text}
            onChange={(event) => form.setText(event.target.value)}
          />
          <Input
            label={key("orderNote")}
            dir="auto"
            maxLength={60}
            autoComplete="off"
            enterKeyHint="done"
            value={form.note}
            onChange={(event) => form.setNote(event.target.value)}
          />
        </>
      ) : null}
      {form.variant === "handle" ? (
        <Input
          label={key("handleText")}
          dir="ltr"
          maxLength={60}
          autoComplete="off"
          enterKeyHint="done"
          value={form.text}
          error={Boolean(fault("text"))}
          errorText={fault("text")}
          onChange={(event) => form.setText(event.target.value)}
        />
      ) : null}
      {form.variant === "price" || form.variant === "discount" ? (
        <>
          <ToggleGroup
            variant="default"
            aria-label={key("kind")}
            value={[form.variant]}
            onValueChange={(value) => {
              const next = KINDS.find((kind) => kind === value[0]);
              if (next) form.setVariant(next);
            }}
          >
            {KINDS.map((kind) => (
              <ToggleGroupItem key={kind} value={kind}>
                {key(kind)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Input
            label={key("product")}
            dir="auto"
            maxLength={80}
            autoComplete="off"
            enterKeyHint="next"
            value={form.title}
            onChange={(event) => form.setTitle(event.target.value)}
          />
          <Input
            {...numeric}
            label={key("amount")}
            value={form.price}
            error={Boolean(fault("price"))}
            errorText={fault("price")}
            onChange={(event) => form.setPrice(event.target.value)}
          />
          {form.variant === "discount" ? (
            <Input
              {...numeric}
              label={key("oldAmount")}
              value={form.oldPrice}
              error={Boolean(fault("old"))}
              errorText={fault("old")}
              helperText={
                percent === null
                  ? undefined
                  : `${percent.toLocaleString("fa-IR")}٪ ${key("off")}`
              }
              onChange={(event) => form.setOldPrice(event.target.value)}
            />
          ) : null}
        </>
      ) : null}
      <ToggleGroup
        variant="default"
        aria-label={key("look")}
        value={form.look ? [form.look] : []}
        onValueChange={(value) => {
          const next = CARD_LOOKS.find((look) => look === value[0]);
          if (next) form.setLook(next);
        }}
      >
        {CARD_LOOKS.map((look) => (
          <ToggleGroupItem key={look} value={look}>
            {key(`looks.${look}`)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {adding ? (
        <Input
          {...numeric}
          label={key("seconds")}
          value={form.seconds}
          error={Boolean(fault("seconds"))}
          errorText={fault("seconds")}
          onChange={(event) => form.setSeconds(event.target.value)}
        />
      ) : null}
    </>
  );
}
