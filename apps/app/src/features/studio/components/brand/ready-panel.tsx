import { useState } from "react";
import {
  CaptionsIcon,
  ImageIcon,
  StoreIcon,
  Trash2Icon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { List, ListSwitch } from "@perpix/ui/components/list";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@perpix/ui/components/tabs";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import {
  applyReady,
  hasOwnLook,
  hasReadyObjects,
  type ReadyPlan,
} from "../../model/brand-apply";
import type { DesignDocument } from "../../model/document";
import type { CanvasSize } from "../../objects/base";
import { dropBrand, keepBrand } from "../../services/settings-sync";
import type { BrandKit } from "../../storage/brand-kit";
import { ResponsivePanel } from "../responsive-panel";
import { BrandSummaryBar } from "./brand-summary-bar";
import { captionBandsOf } from "./caption-bands";
import { LookFields } from "./look-fields";
import { ReadyPreview } from "./ready-preview";
import { RemoveBrandDialog } from "./remove-brand-dialog";
import { ShopFields } from "./shop-fields";
import { useBrand } from "./use-brand";
import { channelOf, shopProblem, useReadyForm } from "./use-ready-form";

type BrandTab = "apply" | "look" | "shop";

interface ReadyPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canvas: CanvasSize;
  document: DesignDocument;
  /** The moment the editor shows, in seconds. */
  at: number;
  /** Makes one edit of the design: one step of the history. */
  onEdit: (recipe: (draft: DesignDocument) => void) => void;
}

/** Studio "My Brand" dialog: applies only brand elements (logo, order strip, caption style) without touching product tags. */
export function ReadyPanel({
  open,
  onOpenChange,
  canvas,
  document,
  at,
  onEdit,
}: ReadyPanelProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);
  const { kit, setKit } = useBrand(open);
  const form = useReadyForm(open, kit);
  const [tab, setTab] = useState<BrandTab>("apply");
  const [includeLogo, setIncludeLogo] = useState(true);
  const [includeOrder, setIncludeOrder] = useState(true);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const hasCaptions = document.objects.some(
    (object) => object.kind === "caption",
  );
  const choosable = hasCaptions && hasOwnLook(form.draft);
  const hasSavedShop = Boolean(kit && shopProblem(kit) === null);

  const planFor = (shop: BrandKit): ReadyPlan => ({
    kit: shop,
    words: {
      unit: t("features.studio.card.unit"),
      offLabel: t("features.studio.card.off"),
      order: key(`orderLine.${channelOf(shop)}`),
    },
    canvas,
    logoName: key("logoName"),
    captionBands: captionBandsOf(document.objects),
    captions: choosable && captionsOn,
    includeLogo,
    includeOrder,
    repositionLogo: form.logoChanged,
  });

  const apply = async () => {
    const shop = form.finished();
    if (!shop) {
      if (hasSavedShop) setTab("shop");
      return;
    }
    const again = hasReadyObjects(document);
    onEdit(applyReady(planFor(shop)));
    onOpenChange(false);
    setKit(shop);
    if (!(await keepBrand(shop))) toast.warning(key("visitOnly"));
    else toast.success(key(again ? "updated" : "applied"));
  };

  const forget = async () => {
    setConfirmRemove(false);
    await dropBrand();
    form.forget();
    setKit(null);
    setTab("apply");
  };

  const orderPreview = [
    form.draft.ctaText?.trim() || key(`orderLine.${channelOf(form.draft)}`),
    form.draft.order?.contact?.trim(),
    form.draft.handle?.trim(),
  ]
    .filter(Boolean)
    .join(" · ");

  const includeSwitches = (
    <div className="flex flex-col gap-2">
      <Typography variant="footnote" weight="medium">
        {key("includeTitle")}
      </Typography>
      <List variant="subtle">
        {form.draft.logo ? (
          <ListSwitch
            icon={<ImageIcon aria-hidden />}
            description={key("putLogoDesc")}
            checked={includeLogo}
            onCheckedChange={setIncludeLogo}
          >
            {key("putLogo")}
          </ListSwitch>
        ) : null}
        <ListSwitch
          icon={<StoreIcon aria-hidden />}
          description={orderPreview || key("putOrderDesc")}
          checked={includeOrder}
          onCheckedChange={setIncludeOrder}
        >
          {key("putOrder")}
        </ListSwitch>
        {choosable ? (
          <ListSwitch
            icon={<CaptionsIcon aria-hidden />}
            description={key("putCaptionsDesc")}
            checked={captionsOn}
            onCheckedChange={setCaptionsOn}
          >
            {key("putCaptions")}
          </ListSwitch>
        ) : null}
      </List>
    </div>
  );

  return (
    <>
      <ResponsivePanel
        open={open}
        onOpenChange={onOpenChange}
        size="lg"
        detent="tall"
        title={key("title")}
        closeLabel={t("features.studio.close")}
        footer={
          kit === undefined ? undefined : (
            <Button variant="tinted" shape="pill" onClick={() => void apply()}>
              {key("apply")}
            </Button>
          )
        }
      >
        {open && kit !== undefined ? (
          hasSavedShop ? (
            <Tabs
              value={tab}
              onValueChange={(value) => setTab(value as BrandTab)}
              className="flex flex-col gap-block"
            >
              <TabsList variant="segmented" size="sm" className="w-full">
                <TabsTrigger value="apply">{key("tabs.apply")}</TabsTrigger>
                <TabsTrigger value="look">{key("tabs.look")}</TabsTrigger>
                <TabsTrigger value="shop">{key("tabs.shop")}</TabsTrigger>
              </TabsList>

              <TabsContent value="apply" className="flex flex-col gap-block">
                <ReadyPreview
                  document={document}
                  plan={planFor(form.draft)}
                  canvas={canvas}
                  at={at}
                />
                <BrandSummaryBar
                  kit={form.draft}
                  onEditLook={() => setTab("look")}
                  onEditShop={() => setTab("shop")}
                />
                {includeSwitches}
              </TabsContent>

              <TabsContent value="look" className="flex flex-col gap-block">
                <ReadyPreview
                  document={document}
                  plan={planFor(form.draft)}
                  canvas={canvas}
                  at={at}
                />
                <LookFields form={form} />
              </TabsContent>

              <TabsContent value="shop" className="flex flex-col gap-block">
                <ShopFields form={form} />
                <Button
                  variant="plain"
                  shape="pill"
                  className="self-center text-destructive"
                  onClick={() => setConfirmRemove(true)}
                >
                  <Trash2Icon aria-hidden />
                  {key("remove")}
                </Button>
              </TabsContent>
            </Tabs>
          ) : (
            <div className="flex flex-col gap-block">
              <ReadyPreview
                document={document}
                plan={planFor(form.draft)}
                canvas={canvas}
                at={at}
              />
              <ShopFields form={form} />
              <LookFields form={form} />
              {includeSwitches}
            </div>
          )
        ) : null}
      </ResponsivePanel>
      <RemoveBrandDialog
        open={confirmRemove}
        onOpenChange={setConfirmRemove}
        onConfirm={() => void forget()}
      />
    </>
  );
}
