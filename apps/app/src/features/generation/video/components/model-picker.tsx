import { useState } from "react";
import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import {
  ResponsivePicker,
  ResponsivePickerBody,
  ResponsivePickerClose,
  ResponsivePickerContent,
  ResponsivePickerDescription,
  ResponsivePickerHeader,
  ResponsivePickerTitle,
  ResponsivePickerTrigger,
} from "@perpix/ui/components/responsive-picker";
import { cn } from "@perpix/ui/lib/utils";
import {
  CheckIcon,
  ChevronDownIcon,
  LockKeyholeIcon,
  SearchIcon,
  XIcon,
} from "@animateicons/react/lucide";

import { ModelIcon } from "./model-icon";
import { useAppTranslate } from "@/shared/hooks";
import type { useGenerationPromptBox } from "@/features/generation/hooks";
import { isModelAllowed } from "@/features/generation/model/model-access";

function getModelDescription(
  name: string,
  t: ReturnType<typeof useAppTranslate>["t"],
) {
  const normalizedName = name.toLocaleLowerCase();
  if (normalizedName.includes("grok") && normalizedName.includes("1.5"))
    return t("pages.generation.video.studio.modelDescriptions.grokCompact");
  if (normalizedName.includes("wan"))
    return t("pages.generation.video.studio.modelDescriptions.wan");
  if (normalizedName.includes("grok"))
    return t("pages.generation.video.studio.modelDescriptions.grok");
  if (normalizedName.includes("seedance"))
    return t("pages.generation.video.studio.modelDescriptions.seedance");
  if (normalizedName.includes("aleph"))
    return t("pages.generation.video.studio.modelDescriptions.aleph");
  if (normalizedName.includes("kling"))
    return t("pages.generation.video.studio.modelDescriptions.kling");
  return t("pages.generation.video.studio.modelDescriptions.default");
}

export function VideoModelPicker({
  model,
  disabled,
}: {
  model: ReturnType<typeof useGenerationPromptBox>["model"];
  disabled: boolean;
}) {
  const { t } = useAppTranslate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const models = model.modelsListState.data ?? [];
  const current = models.find((item) => item.uuid === model.currentModel);
  const name =
    current?.display_name || current?.name || t("common.chooseModel");
  const matches = models.filter((item) =>
    `${item.display_name ?? ""} ${item.name}`
      .toLocaleLowerCase()
      .includes(query.trim().toLocaleLowerCase()),
  );
  return (
    <ResponsivePicker
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value) setQuery("");
      }}
    >
      <ResponsivePickerTrigger
        type="button"
        disabled={disabled}
        className="hover-capable:hover:bg-muted/60 flex min-h-touch w-full cursor-pointer items-center gap-3 rounded-control border border-border glass-flat px-inset-sm py-2 text-start pressable focus-ring outline-none transition-colors duration-150 disabled:cursor-wait disabled:opacity-55 motion-reduce:transition-none [&>svg:last-child]:ms-auto [&>svg:last-child]:flex-none"
        aria-label={`${t("common.chooseModel")} ${name}`}
      >
        <ModelIcon
          key={`${name}-${current?.icon_url ?? ""}`}
          url={current?.icon_url}
          name={name}
          modelId={current?.name}
        />
        <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
          <small className="text-footnote text-muted-foreground">
            {t("pages.generation.video.studio.model")}
          </small>
          <strong
            dir="auto"
            className="text-headline font-semibold wrap-anywhere"
          >
            {name}
          </strong>
        </span>
        <ChevronDownIcon
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      </ResponsivePickerTrigger>
      <ResponsivePickerContent
        side="left"
        align="start"
        sideOffset={12}
        collisionPadding={16}
        className="flex flex-col gap-block overflow-hidden md:max-h-[min(36rem,calc(100dvh-3rem))] md:w-[min(36rem,max(20rem,calc(100vw-48rem)))]"
      >
        <ResponsivePickerHeader className="flex-row items-start justify-between gap-group">
          <div className="min-w-0">
            <ResponsivePickerTitle>
              {t("common.chooseModel")}
            </ResponsivePickerTitle>
            <ResponsivePickerDescription className="mt-1">
              {t("pages.generation.video.studio.modelHint")}
            </ResponsivePickerDescription>
          </div>
          <ResponsivePickerClose
            render={<Button variant="plain" size="icon-sm" />}
            aria-label={t("common.close")}
          >
            <XIcon aria-hidden="true" />
          </ResponsivePickerClose>
        </ResponsivePickerHeader>
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label={t("pages.generation.video.studio.modelSearch")}
          placeholder={t("pages.generation.video.studio.modelSearch")}
          startIcon={<SearchIcon className="size-4" aria-hidden="true" />}
        />
        <ResponsivePickerBody className="overflow-y-auto overscroll-contain pe-1">
          <div className="grid grid-cols-1 gap-group md:grid-cols-2">
            {matches.map((item) => {
              const modelName = item.display_name || item.name;
              const selected = item.uuid === model.currentModel;
              return (
                <button
                  key={item.uuid}
                  type="button"
                  aria-label={modelName}
                  aria-pressed={selected}
                  data-selected={selected || undefined}
                  className={cn(
                    "relative grid min-h-touch w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-card border p-inset-sm text-start pressable focus-ring outline-none transition-colors duration-150 motion-reduce:transition-none",
                    selected
                      ? "selected-state"
                      : "border-border glass-flat text-foreground hover:bg-muted/50",
                  )}
                  onClick={() => {
                    model.setCurrentModel(item.uuid);
                    setOpen(false);
                    setQuery("");
                  }}
                >
                  <ModelIcon
                    className="size-12 rounded-control"
                    key={`${modelName}-${item.icon_url ?? ""}`}
                    url={item.icon_url}
                    name={modelName}
                    modelId={item.name}
                  />
                  <span className="flex min-w-0 flex-1 flex-col items-start gap-group text-start">
                    <strong
                      dir="ltr"
                      className={cn(
                        "block w-full truncate text-start text-headline leading-snug font-semibold",
                        selected && "pe-8",
                      )}
                    >
                      {modelName}
                    </strong>
                    <span className="line-clamp-2 text-footnote text-muted-foreground">
                      {getModelDescription(modelName, t)}
                    </span>
                    {!isModelAllowed(item, model.allowedModelNames) && (
                      <small className="flex max-w-full items-center gap-1 text-caption font-medium text-warning">
                        <LockKeyholeIcon
                          className="size-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {t("common.upgradeRequired")}
                        </span>
                      </small>
                    )}
                  </span>
                  {selected && (
                    <span className="absolute end-2 top-2 grid size-6 place-items-center rounded-full border border-primary/30 bg-primary/15 text-primary">
                      <CheckIcon className="size-4" aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
            {!matches.length && (
              <output className="col-span-full block px-inset-sm py-8 text-center text-footnote text-muted-foreground">
                {t("pages.generation.video.studio.noSearchResults")}
              </output>
            )}
          </div>
        </ResponsivePickerBody>
      </ResponsivePickerContent>
    </ResponsivePicker>
  );
}
