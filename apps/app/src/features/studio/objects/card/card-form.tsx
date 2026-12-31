import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { useAppTranslate } from "@/shared/hooks";
import { LookPicker } from "../../components/look-picker";
import type { BrandColors } from "../../model/brand-colors";
import { formatPrice, percentOff } from "../../model/price";
import type { CardForm } from "./use-card-form";

const KINDS = ["price", "discount"] as const;
const QUICK_SECONDS = [4, 8] as const;

/** The fields of a unified product tag (price/discount), order strip or page-name card. */
export function CardFields({
  form,
  adding,
  total,
  brand,
}: {
  form: CardForm;
  brand?: BrandColors;
  /** A new card also asks how long it stays. */
  adding: boolean;
  /** Total video duration in seconds, for quick duration chips. */
  total?: number;
}) {
  const { t } = useAppTranslate();
  const key = (name: string, values?: Record<string, string | number>) =>
    t(`features.studio.card.${name}`, values);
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
  const fullSeconds = total ? Math.max(1, Math.round(total)) : undefined;

  return (
    <>
      {form.variant === "order" ? (
        <div className="flex flex-col gap-group rounded-card glass-flat p-inset">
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
        </div>
      ) : null}

      {form.variant === "handle" ? (
        <div className="flex flex-col gap-group rounded-card glass-flat p-inset">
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
        </div>
      ) : null}

      {form.variant === "price" || form.variant === "discount" ? (
        <div className="flex flex-col gap-group rounded-card glass-flat p-inset">
          <ToggleGroup
            variant="default"
            className="w-full"
            aria-label={key("kind")}
            value={[form.variant]}
            onValueChange={(value) => {
              const next = KINDS.find((kind) => kind === value[0]);
              if (next) form.setVariant(next);
            }}
          >
            {KINDS.map((kind) => (
              <ToggleGroupItem key={kind} value={kind} className="flex-1">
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
          <div
            className={
              form.variant === "discount"
                ? "grid grid-cols-1 items-start gap-group *:min-w-0 sm:grid-cols-2"
                : "flex flex-col"
            }
          >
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
          </div>
        </div>
      ) : null}

      <div className="rounded-card glass-flat p-inset">
        <LookPicker value={form.look} brand={brand} onPick={form.setLook} />
      </div>

      {adding ? (
        <div className="flex flex-col gap-2 rounded-card glass-flat p-inset">
          <Input
            {...numeric}
            label={key("seconds")}
            value={form.seconds}
            error={Boolean(fault("seconds"))}
            errorText={fault("seconds")}
            onChange={(event) => form.setSeconds(event.target.value)}
          />
          <div className="flex flex-wrap gap-1">
            {QUICK_SECONDS.map((sec) => {
              const label = key("secondsShort", {
                n: sec.toLocaleString("fa-IR"),
              });
              const active = form.length === sec;
              return (
                <Button
                  key={sec}
                  size="xs"
                  shape="pill"
                  variant="subtle"
                  aria-pressed={active}
                  onClick={() => form.setSeconds(formatPrice(sec))}
                >
                  {label}
                </Button>
              );
            })}
            {fullSeconds ? (
              <Button
                size="xs"
                shape="pill"
                variant="subtle"
                aria-pressed={form.length === fullSeconds}
                onClick={() => form.setSeconds(formatPrice(fullSeconds))}
              >
                {key("wholeVideo")}
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
