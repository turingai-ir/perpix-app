import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@perpix/ui/components/tabs";
import { useAppTranslate } from "@/shared/hooks";
import type { CaptionObject } from "../caption-model";
import { EffectsTab } from "./effects-tab";
import { StyleTab } from "./style-tab";
import { TemplatesTab } from "./templates-tab";

interface StyleTabsProps {
  object: CaptionObject;
  canvas?: { width: number; height: number };
  videoId?: string;
  onChange: (patch: Partial<CaptionObject>, key?: string) => void;
}

/** The style sheet's three task-focused sections: templates, style/typography, and position/effects. */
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
        <TabsTrigger value="style">
          {t("features.studio.caption.tabs.style")}
        </TabsTrigger>
        <TabsTrigger value="effects">
          {t("features.studio.caption.tabs.effects")}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="templates">
        <TemplatesTab object={object} onChange={onChange} />
      </TabsContent>
      <TabsContent value="style">
        <StyleTab object={object} onChange={onChange} />
      </TabsContent>
      <TabsContent value="effects">
        <EffectsTab
          object={object}
          canvas={canvas}
          videoId={videoId}
          onChange={onChange}
        />
      </TabsContent>
    </Tabs>
  );
}
