import type { FC } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  LoaderCircleIcon,
  LockKeyholeIcon,
} from "@animateicons/react/lucide";
import { ImageModelLogo } from "./model-logo";
import { Button } from "@perpix/ui/components/button";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
} from "@/shared/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@perpix/ui/components/popover";
import type { useModel } from "@/features/generation/hooks/use-model";
import { isModelAllowed } from "@/features/generation/model/model-access";
import { getTierPriceUsdmicroRange } from "@/features/generation/model/model-pricing";
import { formatTokenAmount } from "@/shared/utils";
import { getModelStrength } from "../model/model-strength";
import { useModelDiscovery } from "../hooks/use-model-discovery";

interface ImageModelDiscoveryProps {
  disabled: boolean;
  model: ReturnType<typeof useModel>;
}

const formatCompactRange = (
  priceRange: { min: number; max: number } | null,
  t: ReturnType<typeof useModelDiscovery>["t"],
): string | null => {
  if (!priceRange) return null;
  if (priceRange.min === priceRange.max) {
    return t("pages.generation.modelTokenPrice.compactSingle", {
      amount: formatTokenAmount(priceRange.min),
    });
  }
  return t("pages.generation.modelTokenPrice.compactRange", {
    min: formatTokenAmount(priceRange.min),
    max: formatTokenAmount(priceRange.max),
  });
};

export const ImageModelDiscovery: FC<ImageModelDiscoveryProps> = ({
  disabled,
  model,
}) => {
  const {
    t,
    open,
    setOpen,
    openedWithTouch,
    popoverRef,
    models,
    selected,
    loading,
    allowedModelNames,
    isModelsError,
    handlePointerDown,
    handleKeyDown,
    handleSelectModel,
  } = useModelDiscovery(model);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            disabled={disabled || loading}
            role="combobox"
            aria-expanded={open}
            aria-label={t("common.chooseModel")}
            onPointerDown={handlePointerDown}
            onKeyDown={handleKeyDown}
            className="h-touch w-full max-w-full justify-start gap-3 rounded-xl bg-muted/40 px-3 transition-colors hover:bg-muted/60"
          />
        }
      >
        {loading ? (
          <LoaderCircleIcon className="size-5 animate-spin" />
        ) : (
          <ImageModelLogo
            name={selected?.name ?? ""}
            displayName={selected?.display_name}
            iconUrl={selected?.icon_url}
          />
        )}
        <span dir="ltr" className="min-w-0 flex-1 truncate text-start">
          {selected?.display_name ?? selected?.name ?? t("common.chooseModel")}
        </span>
        <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent
        ref={popoverRef}
        tabIndex={-1}
        side="top"
        align="end"
        sideOffset={12}
        collisionPadding={16}
        initialFocus={() =>
          openedWithTouch.current ? popoverRef.current : true
        }
        className="max-h-(--available-height) w-[min(460px,calc(100vw-2rem))] overflow-hidden p-1.5"
      >
        <Command className="h-auto min-h-0">
          <CommandInput
            placeholder={t("pages.generation.image.studio.searchModels")}
          />
          <CommandList className="max-h-[min(440px,calc(100dvh-12rem))] min-h-0 flex-1">
            <CommandEmpty>
              {t(
                isModelsError
                  ? "pages.generation.image.studio.modelError"
                  : "pages.generation.image.studio.noResults",
              )}
            </CommandEmpty>
            {models.map((item) => {
              const active = item.uuid === model.currentModel;
              const allowed = isModelAllowed(item, allowedModelNames);
              const strength = getModelStrength(
                item.description,
                item.name,
                item.display_name,
              );
              const priceRange = getTierPriceUsdmicroRange([
                { price_usdmicro: item.min_cost },
                { price_usdmicro: item.max_cost },
              ]);
              const priceLabel = formatCompactRange(priceRange, t);
              return (
                <CommandItem
                  key={item.uuid}
                  value={`${item.display_name} ${item.name}`}
                  disabled={disabled}
                  onSelect={() => handleSelectModel(item.uuid)}
                  className="my-1 cursor-pointer gap-3 rounded-xl border border-transparent p-3 data-[selected=true]:border-primary/30 data-[selected=true]:bg-primary/5"
                >
                  <span className="flex size-touch shrink-0 items-center justify-center rounded-xl bg-muted">
                    <ImageModelLogo
                      name={item.name}
                      displayName={item.display_name}
                      iconUrl={item.icon_url}
                    />
                  </span>
                  <span className="min-w-0 flex-1 text-start">
                    <span dir="ltr" className="block text-start font-semibold">
                      {item.display_name ?? item.name}
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-muted-foreground sm:whitespace-nowrap">
                      {t(
                        `pages.generation.image.studio.modelStrengths.${strength}`,
                      )}
                    </span>
                    {priceLabel ? (
                      <span className="mt-0.5 block text-caption text-muted-foreground tabular-nums">
                        {priceLabel}
                      </span>
                    ) : null}
                    {!allowed && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <LockKeyholeIcon className="size-3" />
                        {t("common.upgradeRequired")}
                      </span>
                    )}
                  </span>
                  {active && (
                    <CheckIcon
                      className="size-4 shrink-0 text-primary"
                      aria-label={t("pages.generation.image.studio.selected")}
                    />
                  )}
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
