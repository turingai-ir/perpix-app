import { useRef, useState } from "react";
import {
  ChevronDownIcon,
  SearchIcon,
  SparklesIcon,
  XIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { ChoiceTile, ChoiceTileGroup } from "@perpix/ui/components/choice-tile";
import { Input } from "@perpix/ui/components/input";
import { ModelOwnerLogo } from "@perpix/ui/components/model-owner-logo";
import {
  ResponsivePicker,
  ResponsivePickerBody,
  ResponsivePickerClose,
  ResponsivePickerContent,
  ResponsivePickerHeader,
  ResponsivePickerTitle,
  ResponsivePickerTrigger,
} from "@perpix/ui/components/responsive-picker";
import { useAppTranslate } from "@/shared/hooks";
import type { SchemaAiRegistryModelSummary } from "@/shared/api";
import type { useModel } from "../../hooks/use-model";
import { isModelAllowed } from "../../model/model-access";
import { usePriceLabel } from "../hooks/use-price-label";
import { getModelDescriptionKey } from "../model/model-description";
import type { StudioMedia } from "../model/templates";
import { PickerCaption } from "./option-picker";

const nameOf = (model: SchemaAiRegistryModelSummary) =>
  model.display_name || model.name;

function ModelLogo({
  model,
  animateArrival,
}: {
  model: SchemaAiRegistryModelSummary;
  animateArrival?: boolean;
}) {
  return (
    <ModelOwnerLogo
      key={model.uuid}
      owner={model.model_owner}
      fallbackSrc={model.icon_url}
      fallback={<SparklesIcon className="size-5" />}
      animateArrival={animateArrival}
      className={animateArrival ? undefined : "size-6"}
    />
  );
}

export function ModelPicker({
  media,
  model,
  disabled,
}: {
  media: StudioMedia;
  model: ReturnType<typeof useModel>;
  disabled?: boolean;
}) {
  const { t } = useAppTranslate();
  const formatPrice = usePriceLabel();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  // Arrow keys walk through the models; each one is a new form, so only a press or Enter chooses.
  const [highlighted, setHighlighted] = useState<string>();
  const openedByTouch = useRef(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const models = model.modelsListState.data ?? [];
  const current = models.find(({ uuid }) => uuid === model.currentModel);
  const search = query.trim().toLocaleLowerCase();
  const matches = models.filter((item) =>
    `${item.display_name ?? ""} ${item.name}`
      .toLocaleLowerCase()
      .includes(search),
  );
  const label = t("common.chooseModel");
  const change = (next: boolean) => {
    setOpen(next);
    setHighlighted(undefined);
    if (!next) setQuery("");
  };
  const choose = (uuid: string) => {
    model.setCurrentModel(uuid);
    change(false);
  };

  return (
    <ResponsivePicker open={open} onOpenChange={change}>
      <ResponsivePickerTrigger
        disabled={disabled}
        aria-label={current ? `${label}: ${nameOf(current)}` : label}
        data-testid="studio-model-control"
        onPointerDown={(event) => {
          openedByTouch.current = event.pointerType !== "mouse";
        }}
        onKeyDown={() => {
          openedByTouch.current = false;
        }}
        render={
          <Button
            type="button"
            variant="outline"
            loading={model.modelsListState.isLoading}
            className="min-w-0 flex-1 justify-start sm:max-w-80 sm:flex-none"
          />
        }
      >
        {current ? <ModelLogo model={current} animateArrival /> : null}
        {current ? (
          <PickerCaption>{t("pages.generation.studio.model")}</PickerCaption>
        ) : null}
        <span dir="auto" className="min-w-0 truncate">
          {current ? nameOf(current) : label}
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className="ms-auto size-4 text-muted-foreground sm:ms-0"
        />
      </ResponsivePickerTrigger>
      <ResponsivePickerContent
        ref={contentRef}
        tabIndex={-1}
        side="top"
        align="start"
        // A keyboard that jumps up on touch would cover the very list that was asked for.
        initialFocus={() =>
          openedByTouch.current ? contentRef.current : searchRef.current
        }
        className="flex flex-col gap-group overflow-hidden md:max-h-[min(36rem,var(--available-height))] md:w-116"
      >
        <ResponsivePickerHeader className="flex-row items-center justify-between gap-group">
          <ResponsivePickerTitle className="text-headline">
            {label}
          </ResponsivePickerTitle>
          <ResponsivePickerClose
            render={<Button variant="plain" size="icon-sm" />}
            aria-label={t("common.close")}
          >
            <XIcon aria-hidden="true" />
          </ResponsivePickerClose>
        </ResponsivePickerHeader>
        <Input
          ref={searchRef}
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setHighlighted(undefined);
          }}
          onKeyDown={(event) => {
            const first = matches[0];
            if (!first) return;
            if (event.key === "Enter" && search) {
              event.preventDefault();
              choose(first.uuid);
            }
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setHighlighted(first.uuid);
              contentRef.current
                ?.querySelector<HTMLElement>('[role="radio"]')
                ?.focus();
            }
          }}
          aria-label={t("pages.generation.studio.searchModels")}
          placeholder={t("pages.generation.studio.searchModels")}
          startIcon={<SearchIcon className="size-4" aria-hidden="true" />}
        />
        <ResponsivePickerBody>
          {matches.length > 0 ? (
            <ChoiceTileGroup
              aria-label={label}
              columns={1}
              value={highlighted ?? model.currentModel ?? null}
              onValueChange={(uuid) => setHighlighted(uuid ?? undefined)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                if (event.target instanceof HTMLElement) event.target.click();
              }}
            >
              {matches.map((item) => {
                const descriptionKey = getModelDescriptionKey(media, item);
                return (
                  <ChoiceTile
                    key={item.uuid}
                    value={item.uuid}
                    layout="row"
                    media={<ModelLogo model={item} />}
                    label={<bdi dir="ltr">{nameOf(item)}</bdi>}
                    description={descriptionKey ? t(descriptionKey) : undefined}
                    meta={formatPrice(item.min_cost, item.max_cost)}
                    lockedLabel={
                      isModelAllowed(item, model.allowedModelNames)
                        ? undefined
                        : t("common.upgradeRequired")
                    }
                    onClick={() => choose(item.uuid)}
                  />
                );
              })}
            </ChoiceTileGroup>
          ) : (
            <output className="block py-6 text-center text-footnote text-muted-foreground">
              {t(
                model.modelsListState.isError
                  ? "pages.generation.studio.loadError"
                  : "pages.generation.image.studio.noResults",
              )}
            </output>
          )}
        </ResponsivePickerBody>
      </ResponsivePickerContent>
    </ResponsivePicker>
  );
}
