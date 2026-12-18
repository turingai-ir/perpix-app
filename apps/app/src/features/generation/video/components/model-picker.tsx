import { useState } from "react";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Input } from "@perpix/ui/components/input";
import {
  CheckIcon,
  ChevronDownIcon,
  LockKeyholeIcon,
  SearchIcon,
  XIcon,
} from "@animateicons/react/lucide";

import { ModelIcon } from "./model-icon";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@perpix/ui/components/sheet";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@perpix/ui/components/dialog";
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
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const Root = isMobile ? Sheet : Dialog;
  const Trigger = isMobile ? SheetTrigger : DialogTrigger;
  const Content = isMobile ? SheetContent : DialogContent;
  const Title = isMobile ? SheetTitle : DialogTitle;
  const Description = isMobile ? SheetDescription : DialogDescription;
  const Close = isMobile ? SheetClose : DialogClose;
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
    <Root
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value) setQuery("");
      }}
    >
      <Trigger
        type="button"
        disabled={disabled}
        className="hover-capable:hover:bg-accent flex min-h-18 w-full cursor-pointer items-center gap-3 rounded-xl border border-border bg-muted px-3.5 py-3 text-start transition-[background-color,border-color] duration-150 disabled:cursor-wait disabled:opacity-55 motion-reduce:transition-none [&>svg:last-child]:ms-auto [&>svg:last-child]:flex-none"
        aria-label={`${t("common.chooseModel")} ${name}`}
      >
        <ModelIcon
          key={`${name}-${current?.icon_url ?? ""}`}
          url={current?.icon_url}
          name={name}
          modelId={current?.name}
        />
        <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
          <small className="text-xs leading-normal text-muted-foreground">
            {t("pages.generation.video.studio.model")}
          </small>
          <strong
            dir="auto"
            className="text-headline leading-normal font-semibold wrap-anywhere"
          >
            {name}
          </strong>
        </span>
        <ChevronDownIcon size={18} aria-hidden="true" />
      </Trigger>
      <Content
        className={
          isMobile
            ? "flex max-h-[90dvh] flex-col gap-4 overflow-hidden pb-[max(20px,env(safe-area-inset-bottom))]"
            : "max-h-[min(720px,86dvh)] gap-4 overflow-hidden sm:max-w-180"
        }
        {...(isMobile ? { side: "bottom" as const } : { size: "full" as const })}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <Title>{t("common.chooseModel")}</Title>
            <Description className="mt-1 leading-relaxed text-muted-foreground">
              {t("pages.generation.video.studio.modelHint")}
            </Description>
          </div>
          <Close
            render={<Button variant="glass" size="icon-lg" shape="pill" />}
            aria-label={t("common.close")}
          >
            <XIcon aria-hidden="true" />
          </Close>
        </div>
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label={t("pages.generation.video.studio.modelSearch")}
          placeholder={t("pages.generation.video.studio.modelSearch")}
          startIcon={<SearchIcon size={18} aria-hidden="true" />}
        />
        <ScrollArea
          className="max-h-[min(58dvh,500px)] min-h-0"
          viewportClassName="max-h-[inherit]"
        >
          <div className="grid grid-cols-2 gap-2.5 p-px pe-1 max-[720px]:grid-cols-1">
            {matches.map((item) => {
              const modelName = item.display_name || item.name;
              return (
                <Card
                  render={<button type="button" />}
                  interactive
                  selected={item.uuid === model.currentModel}
                  key={item.uuid}
                  className="grid min-h-37 w-full grid-cols-[auto_minmax(0,1fr)] items-start gap-3 text-start max-[720px]:min-h-30"
                  aria-label={modelName}
                  aria-pressed={item.uuid === model.currentModel}
                  onClick={() => {
                    model.setCurrentModel(item.uuid);
                    setOpen(false);
                    setQuery("");
                  }}
                >
                  <ModelIcon
                    className="size-13 rounded-lg"
                    key={`${modelName}-${item.icon_url ?? ""}`}
                    url={item.icon_url}
                    name={modelName}
                    modelId={item.name}
                  />
                  <span className="flex min-w-0 flex-1 flex-col items-start gap-2.5">
                    <span className="flex min-w-0 flex-col items-start">
                      <strong
                        dir="auto"
                        className="text-headline leading-snug font-semibold wrap-anywhere"
                      >
                        {modelName}
                      </strong>
                    </span>
                    <span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {getModelDescription(modelName, t)}
                    </span>
                    {!isModelAllowed(item, model.allowedModelNames) && (
                      <small className="flex max-w-full items-center gap-1 truncate text-xs text-accent-gold">
                        <LockKeyholeIcon size={12} />
                        {t("common.upgradeRequired")}
                      </small>
                    )}
                  </span>
                  {item.uuid === model.currentModel && (
                    <span className="absolute end-2.5 top-2.5 grid size-6.5 place-items-center rounded-full border border-primary/30 bg-primary/20 text-primary">
                      <CheckIcon size={15} aria-hidden="true" />
                    </span>
                  )}
                </Card>
              );
            })}
            {!matches.length && (
              <p
                role="status"
                className="col-span-full px-3 py-8 text-center text-muted-foreground"
              >
                {t("pages.generation.video.studio.noSearchResults")}
              </p>
            )}
          </div>
        </ScrollArea>
      </Content>
    </Root>
  );
}
