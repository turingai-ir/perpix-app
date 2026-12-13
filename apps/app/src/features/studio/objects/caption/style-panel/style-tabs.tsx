import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@perpix/ui/components/tabs";
import { useAppTranslate } from "@/shared/hooks";
import type { CaptionObject } from "../caption-model";
import { EffectsTab } from "./effects-tab";
import { PositionTab } from "./position-tab";
import { StyleTab } from "./style-tab";
import { TemplatesTab } from "./templates-tab";
import { TypographyTab } from "./typography-tab";

interface StyleTabsProps {
  object: CaptionObject;
  canvas?: { width: number; height: number };
  videoId?: string;
  onChange: (patch: Partial<CaptionObject>) => void;
}

/** The style sheet's five sections as one tablist: arrow keys move between tabs and each panel is labelled by its tab. */
export function StyleTabs({
  object,
  canvas,
  videoId,
  onChange,
}: StyleTabsProps) {
  const { t } = useAppTranslate();
  return (
    <Tabs defaultValue="templates">
      <TabsList
        variant="segmented"
        aria-label={t("features.studio.caption.tabsLabel")}
      >
        <TabsTrigger value="templates">
          {t("features.studio.caption.tabs.templates")}
        </TabsTrigger>
        <TabsTrigger value="typography">
          {t("features.studio.caption.tabs.typography")}
        </TabsTrigger>
        <TabsTrigger value="style">
          {t("features.studio.caption.tabs.style")}
        </TabsTrigger>
        <TabsTrigger value="position">
          {t("features.studio.caption.tabs.position")}
        </TabsTrigger>
        <TabsTrigger value="effects">
          {t("features.studio.caption.tabs.effects")}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="templates">
        <TemplatesTab object={object} onChange={onChange} />
      </TabsContent>
      <TabsContent value="typography">
        <TypographyTab object={object} onChange={onChange} />
      </TabsContent>
      <TabsContent value="style">
        <StyleTab object={object} onChange={onChange} />
      </TabsContent>
      <TabsContent value="position">
        <PositionTab object={object} canvas={canvas} onChange={onChange} />
      </TabsContent>
      <TabsContent value="effects">
        <EffectsTab object={object} videoId={videoId} onChange={onChange} />
      </TabsContent>
    </Tabs>
  );
}
