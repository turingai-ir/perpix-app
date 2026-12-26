import { Input } from "@perpix/ui/components/input";
import { useAppTranslate } from "@/shared/hooks";
import type { ReadyForm } from "./use-ready-form";

/** What changes from one video to the next: the price, and if wanted the name and the price before. */
export function ProductFields({ form }: { form: ReadyForm }) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);
  const fault = (name: "price" | "old") =>
    form.error === name ? key(`errors.${name}`) : undefined;
  const numeric = {
    inputMode: "numeric",
    autoComplete: "off",
    enterKeyHint: "done",
  } as const;

  return (
    <section aria-label={key("product")} className="flex flex-col gap-group">
      <h3 className="text-subhead font-semibold">{key("product")}</h3>
      <Input
        {...numeric}
        label={key("amount")}
        value={form.product.price}
        error={Boolean(fault("price"))}
        errorText={fault("price")}
        helperText={key("amountHint")}
        onChange={(event) => form.setProduct({ price: event.target.value })}
      />
      <Input
        {...numeric}
        label={key("oldAmount")}
        value={form.product.oldPrice}
        error={Boolean(fault("old"))}
        errorText={fault("old")}
        onChange={(event) => form.setProduct({ oldPrice: event.target.value })}
      />
      <Input
        label={key("productName")}
        dir="auto"
        maxLength={80}
        autoComplete="off"
        enterKeyHint="done"
        value={form.product.title}
        onChange={(event) => form.setProduct({ title: event.target.value })}
      />
    </section>
  );
}
