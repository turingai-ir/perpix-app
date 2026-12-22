export interface ChecklistInput {
  isActive: boolean;
  isLlm: boolean;
  /** Cost range of a media model; ignored for an LLM. */
  minCost: number | null;
  links: readonly { isActive: boolean; providerUuid: string }[];
  /** Provider uuids routing skips (out of credit or key rejected). */
  unavailableProviders: ReadonlySet<string>;
  /** `undefined` while the token prices load. */
  hasLlmPrice: boolean | undefined;
}

export interface ChecklistItem {
  id: "active" | "provider" | "available" | "price";
  label: string;
  /** `null` while unknown. */
  ok: boolean | null;
}

export function modelChecklist(input: ChecklistInput): ChecklistItem[] {
  const active = input.links.filter((link) => link.isActive);
  const price = input.isLlm ? input.hasLlmPrice : input.minCost != null;
  return [
    { id: "active", label: "مدل فعال است", ok: input.isActive },
    {
      id: "provider",
      label: "حداقل یک ارائه‌دهندهٔ فعال متصل است",
      ok: active.length > 0,
    },
    {
      id: "available",
      label: "یکی از ارائه‌دهندگان فعال در دسترس است (موجودی و کلید سالم)",
      ok: active.some(
        (link) => !input.unavailableProviders.has(link.providerUuid),
      ),
    },
    {
      id: "price",
      label: input.isLlm
        ? "قیمت توکن برای یکی از اتصال‌ها ثبت شده است"
        : "قیمت مودها ثبت شده است",
      ok: price ?? null,
    },
  ];
}
