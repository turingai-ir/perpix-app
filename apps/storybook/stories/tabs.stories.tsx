import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  BellIcon,
  CheckIcon,
  CreditCardIcon,
  ShieldCheckIcon,
  UserIcon,
  DownloadIcon,
  ClapperboardIcon,
  FolderIcon,
  SparklesIcon,
} from "@animateicons/react/lucide";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Slider } from "@perpix/ui/components/slider";
import { Switch } from "@perpix/ui/components/switch";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  type TabsVariant,
} from "@perpix/ui/components/tabs";
import { m } from "../i18n";

const meta = {
  title: "Components/Tabs",
  component: TabsList,
  args: {
    variant: "glass",
    size: "md",
    indicator: true,
    scrollable: false,
    showArrows: true,
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: [
        "glass",
        "subtle",
        "flat",
        "ghost",
        "outline",
        "tinted",
        "underline",
        "segmented",
      ],
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
    },
    indicator: {
      control: "boolean",
    },
    scrollable: {
      control: "boolean",
    },
    showArrows: {
      control: "boolean",
    },
  },
  decorators: [
    (Story) => (
      <div className="mx-auto flex min-h-[50vh] w-full max-w-md flex-col items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TabsList>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Tabs defaultValue="captions" className="w-full">
      <TabsList
        variant={args.variant}
        size={args.size}
        indicator={args.indicator}
        scrollable={args.scrollable}
        showArrows={args.showArrows}
        className={args.scrollable ? "w-full" : "grid w-full grid-cols-3"}
      >
        <TabsTrigger value="captions">{m["tabs.captions"]()}</TabsTrigger>
        <TabsTrigger value="audio">{m["tabs.audioSettings"]()}</TabsTrigger>
        <TabsTrigger value="export">{m["tabs.export"]()}</TabsTrigger>
        {args.scrollable ? (
          <>
            <TabsTrigger value="color">{m["tabs.filterColor"]()}</TabsTrigger>
            <TabsTrigger value="translate">
              {m["tabs.smartTranslate"]()}
            </TabsTrigger>
            <TabsTrigger value="effects">
              {m["tabs.visualEffects"]()}
            </TabsTrigger>
          </>
        ) : null}
      </TabsList>

      <TabsContent value="captions">
        <Card variant="glass" className="rounded-card p-inset text-body">
          {m["tabs.captionsDescription"]()}
        </Card>
      </TabsContent>
      <TabsContent value="audio">
        <Card variant="glass" className="rounded-card p-inset text-body">
          {m["tabs.audioDescription"]()}
        </Card>
      </TabsContent>
      <TabsContent value="export">
        <Card variant="glass" className="rounded-card p-inset text-body">
          {m["tabs.exportDescription"]()}
        </Card>
      </TabsContent>
      <TabsContent value="color">
        <Card variant="glass" className="rounded-card p-inset text-body">
          {m["tabs.colorDescription"]()}
        </Card>
      </TabsContent>
      <TabsContent value="translate">
        <Card variant="glass" className="rounded-card p-inset text-body">
          {m["tabs.translateDescription"]()}
        </Card>
      </TabsContent>
      <TabsContent value="effects">
        <Card variant="glass" className="rounded-card p-inset text-body">
          {m["tabs.effectsDescription"]()}
        </Card>
      </TabsContent>
    </Tabs>
  ),
};

function StudioTabsDemo() {
  const [resolution, setResolution] = useState<"4k" | "1080p" | "720p">("4k");

  return (
    <Card
      variant="glass"
      className="w-full space-y-4 rounded-overlay p-inset-lg shadow-overlay"
    >
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-full glass text-primary shadow-raised">
            <ClapperboardIcon aria-hidden="true" className="size-4.5" />
          </div>
          <div>
            <h3 className="text-headline font-semibold text-foreground">
              {m["tabs.productionStudio"]()}
            </h3>
            <p className="text-footnote text-muted-foreground">
              {m["tabs.smartAiConfig"]()}
            </p>
          </div>
        </div>
        <Badge variant="brand" shape="pill" size="sm">
          <SparklesIcon
            aria-hidden="true"
            className="me-1 size-3"
          />
          {m["tabs.versionTwo"]()}
        </Badge>
      </div>

      <Tabs defaultValue="captions" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="captions">{m["tabs.captions"]()}</TabsTrigger>
          <TabsTrigger value="audio">{m["tabs.audioSettings"]()}</TabsTrigger>
          <TabsTrigger value="export">{m["tabs.export"]()}</TabsTrigger>
        </TabsList>

        <TabsContent value="captions" className="min-h-60 space-y-4 pt-1">
          <div className="relative overflow-hidden rounded-control border border-glass-edge-light bg-night p-inset text-center shadow-raised">
            <p className="text-headline font-semibold tracking-wide text-night-foreground">
              {m["tabs.sampleCaptionQuote"]()}
            </p>
            <span className="mt-2 inline-flex items-center gap-1 text-caption text-success">
              <CheckIcon aria-hidden="true" className="size-3" />{" "}
              {m["tabs.timelineSynced"]()}
            </span>
          </div>

          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between text-body">
              <span className="font-medium text-foreground">
                {m["tabs.captionFontSize"]()}
              </span>
              <span
                dir="ltr"
                className="font-mono text-footnote text-muted-foreground"
              >
                24px
              </span>
            </div>
            <Slider
              aria-label={m["tabs.captionFontSize"]()}
              defaultValue={[24]}
              min={14}
              max={42}
              step={1}
            />
            <div className="flex items-center justify-between pt-1">
              <div className="space-y-0.5">
                <span className="block text-body font-medium text-foreground">
                  {m["tabs.wordAnimation"]()}
                </span>
                <span className="block text-footnote text-muted-foreground">
                  {m["tabs.pronunciationHighlight"]()}
                </span>
              </div>
              <Switch aria-label={m["tabs.wordAnimation"]()} defaultChecked />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="audio" className="min-h-60 space-y-4 pt-1">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="block text-body font-medium text-foreground">
                  {m["tabs.removeAmbientNoise"]()}
                </span>
                <span className="block text-footnote text-muted-foreground">
                  {m["tabs.backgroundNoiseFilter"]()}
                </span>
              </div>
              <Switch
                aria-label={m["tabs.removeAmbientNoise"]()}
                defaultChecked
              />
            </div>
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-body">
                <span className="font-medium text-foreground">
                  {m["tabs.enhanceSpeechClarity"]()}
                </span>
                <span
                  dir="ltr"
                  className="font-mono text-footnote text-muted-foreground"
                >
                  +6 dB
                </span>
              </div>
              <Slider
                aria-label={m["tabs.enhanceSpeechClarity"]()}
                defaultValue={[60]}
                min={0}
                max={100}
              />
            </div>
            <div className="flex items-center justify-between rounded-control border border-border/50 bg-muted/40 p-3">
              <span className="text-footnote text-muted-foreground">
                {m["tabs.audioOutputStandard"]()}
              </span>
              <Badge variant="subtle" shape="pill" size="sm">
                {m["tabs.stereoFormat"]()}
              </Badge>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="export" className="min-h-60 space-y-4 pt-1">
          <div className="space-y-3.5">
            <div className="space-y-1.5">
              <span className="block text-body font-medium text-foreground">
                {m["tabs.videoQualityResolution"]()}
              </span>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  size="sm"
                  variant={resolution === "4k" ? "brand" : "glass"}
                  onClick={() => setResolution("4k")}
                >
                  4K Ultra
                </Button>
                <Button
                  size="sm"
                  variant={resolution === "1080p" ? "brand" : "glass"}
                  onClick={() => setResolution("1080p")}
                >
                  1080p FHD
                </Button>
                <Button
                  size="sm"
                  variant={resolution === "720p" ? "brand" : "glass"}
                  onClick={() => setResolution("720p")}
                >
                  720p HD
                </Button>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-control border border-border/50 bg-muted/40 p-3 text-footnote text-muted-foreground">
              <span>{m["tabs.codecBitrate"]()}</span>
              <span dir="ltr" className="font-mono text-foreground">
                H.264 / 28 Mbps
              </span>
            </div>
            <Button variant="tinted" className="mt-2 w-full">
              <DownloadIcon aria-hidden="true" className="size-4" />
              {m["tabs.startRender"]()}
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
}

export const Default: Story = {
  render: () => <StudioTabsDemo />,
};

export const WithSlidingIndicator: Story = {
  name: m["tabs.slidingIndicatorStory"](),
  render: () => (
    <Card
      variant="glass"
      className="w-full space-y-4 rounded-overlay p-inset-lg shadow-overlay"
    >
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-full glass text-primary shadow-raised">
            <FolderIcon aria-hidden="true" className="size-4.5" />
          </div>
          <div>
            <h3 className="text-headline font-semibold text-foreground">
              {m["tabs.manageVideoProjects"]()}
            </h3>
            <p className="text-footnote text-muted-foreground">
              {m["tabs.renderCategoriesStatus"]()}
            </p>
          </div>
        </div>
        <Badge variant="glass" shape="pill" size="sm">
          {m["tabs.projectCount"]()}
        </Badge>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">{m["tabs.allProjects"]()}</TabsTrigger>
          <TabsTrigger value="processing">
            {m["common.processing"]()}
          </TabsTrigger>
          <TabsTrigger value="completed">{m["common.completed"]()}</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="min-h-36 space-y-3 pt-2">
          <div className="flex items-center justify-between rounded-control border border-border/50 bg-card/40 p-3.5 shadow-raised">
            <div className="space-y-1">
              <span className="block text-body font-semibold text-foreground">
                {m["tabs.sampleNowruzProject"]()}
              </span>
              <span className="block text-footnote text-muted-foreground">
                {m["tabs.bilingualCaptions"]()}
              </span>
            </div>
            <Badge variant="brand" shape="pill" size="sm">
              {m["tabs.readyToDownload"]()}
            </Badge>
          </div>
          <div className="flex items-center justify-between rounded-control border border-border/50 bg-card/40 p-3.5 shadow-raised">
            <div className="space-y-1">
              <span className="block text-body font-semibold text-foreground">
                {m["tabs.samplePodcastEpisode"]()}
              </span>
              <span className="block text-footnote text-muted-foreground">
                {m["tabs.echoRemoval"]()}
              </span>
            </div>
            <Badge variant="tinted" shape="pill" size="sm">
              {m["tabs.rendering"]()}
            </Badge>
          </div>
        </TabsContent>
        <TabsContent value="processing" className="min-h-36 space-y-3 pt-2">
          <div className="flex items-center justify-between rounded-control border border-border/50 bg-card/40 p-3.5 shadow-raised">
            <div className="space-y-1">
              <span className="block text-body font-semibold text-foreground">
                {m["tabs.samplePodcastEpisode"]()}
              </span>
              <span className="block text-footnote text-muted-foreground">
                {m["tabs.renderingProgress"]()}
              </span>
            </div>
            <Badge variant="tinted" shape="pill" size="sm">
              {m["tabs.progressPercent"]()}
            </Badge>
          </div>
        </TabsContent>
        <TabsContent value="completed" className="min-h-36 space-y-3 pt-2">
          <div className="flex items-center justify-between rounded-control border border-border/50 bg-card/40 p-3.5 shadow-raised">
            <div className="space-y-1">
              <span className="block text-body font-semibold text-foreground">
                {m["tabs.sampleNowruzProject"]()}
              </span>
              <span className="block text-footnote text-muted-foreground">
                {m["tabs.durationAndSize"]()}
              </span>
            </div>
            <Button variant="subtle" size="sm">
              <DownloadIcon aria-hidden="true" className="size-3.5" />
              {m["tabs.download"]()}
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  ),
};

export const ScrollableOverflow: Story = {
  name: m["tabs.scrollableTabsStory"](),
  render: () => (
    <Card
      variant="glass"
      className="w-full max-w-sm space-y-4 rounded-overlay p-inset shadow-overlay"
    >
      <div>
        <h3 className="text-headline font-semibold text-foreground">
          {m["tabs.studioToolsFilter"]()}
        </h3>
        <p className="text-footnote text-muted-foreground">
          {m["tabs.scrollableTabsDescription"]()}
        </p>
      </div>

      <Tabs defaultValue="captions" className="w-full">
        <TabsList scrollable className="w-full">
          <TabsTrigger value="all">{m["tabs.all"]()}</TabsTrigger>
          <TabsTrigger value="captions">
            {m["common.autoSubtitles"]()}
          </TabsTrigger>
          <TabsTrigger value="audio">{m["tabs.audioSettings"]()}</TabsTrigger>
          <TabsTrigger value="color">{m["tabs.filterColor"]()}</TabsTrigger>
          <TabsTrigger value="translate">
            {m["tabs.smartTranslate"]()}
          </TabsTrigger>
          <TabsTrigger value="tiktok">
            {m["tabs.tiktokAnimation"]()}
          </TabsTrigger>
          <TabsTrigger value="effects">{m["tabs.visualEffects"]()}</TabsTrigger>
          <TabsTrigger value="export">{m["common.finalOutput"]()}</TabsTrigger>
        </TabsList>

        <TabsContent value="captions" className="pt-2">
          <div className="rounded-control border border-border/50 bg-card/40 p-3 text-body">
            {m["tabs.aiCaptionDescription"]()}
          </div>
        </TabsContent>
        <TabsContent value="translate" className="pt-2">
          <div className="rounded-control border border-border/50 bg-card/40 p-3 text-body">
            {m["tabs.simultaneousTranslation"]()}
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  ),
};

export const DisabledAndSubtle: Story = {
  name: m["tabs.disabledSubtleStory"](),
  render: () => (
    <div className="flex w-full flex-col gap-section">
      <Tabs defaultValue="active" className="w-full">
        <TabsList
          variant="subtle"
          indicator={false}
          className="grid w-full grid-cols-3"
        >
          <TabsTrigger value="active">
            {m["common.glassMaterial"]()}
          </TabsTrigger>
          <TabsTrigger value="beta">{m["tabs.beta"]()}</TabsTrigger>
          <TabsTrigger value="locked" disabled>
            {m["common.inactive"]()}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="active">
          <Card variant="glass" className="rounded-card p-inset text-body">
            {m["tabs.subtleDisabledHint"]()}
          </Card>
        </TabsContent>
        <TabsContent value="beta">
          <Card variant="glass" className="rounded-card p-inset text-body">
            {m["tabs.betaFeaturesDescription"]()}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  ),
};

const ALL_VARIANTS: TabsVariant[] = [
  "glass",
  "subtle",
  "flat",
  "ghost",
  "outline",
  "tinted",
  "underline",
  "segmented",
];

function SampleTriggers() {
  return (
    <>
      <TabsTrigger value="captions">{m["tabs.captions"]()}</TabsTrigger>
      <TabsTrigger value="audio">{m["tabs.audioSettings"]()}</TabsTrigger>
      <TabsTrigger value="export">{m["tabs.export"]()}</TabsTrigger>
    </>
  );
}

export const AllVariants: Story = {
  name: m["tabs.allVariantsStory"](),
  render: () => (
    <div className="flex w-full flex-col gap-section">
      {ALL_VARIANTS.map((variant) => (
        <div key={variant} className="flex flex-col gap-2">
          <span className="text-caption text-muted-foreground" dir="ltr">
            {variant}
          </span>
          <Tabs defaultValue="captions">
            <TabsList variant={variant}>
              <SampleTriggers />
            </TabsList>
          </Tabs>
        </div>
      ))}
    </div>
  ),
};

export const Underline: Story = {
  name: m["tabs.underlineStory"](),
  render: () => (
    <Tabs defaultValue="captions" className="w-full">
      <TabsList variant="underline" className="w-full justify-start">
        <SampleTriggers />
      </TabsList>
      <TabsContent value="captions">
        {m["tabs.captionsDescription"]()}
      </TabsContent>
      <TabsContent value="audio">{m["tabs.audioDescription"]()}</TabsContent>
      <TabsContent value="export">{m["tabs.exportDescription"]()}</TabsContent>
    </Tabs>
  ),
};

export const Segmented: Story = {
  name: m["tabs.segmentedStory"](),
  render: () => (
    <Tabs defaultValue="week" className="w-full">
      <TabsList variant="segmented">
        <TabsTrigger value="day">{m["tabs.day"]()}</TabsTrigger>
        <TabsTrigger value="week">{m["tabs.week"]()}</TabsTrigger>
        <TabsTrigger value="month">{m["tabs.month"]()}</TabsTrigger>
      </TabsList>
    </Tabs>
  ),
};

function SettingsTabs({ variant }: { variant: TabsVariant }) {
  return (
    <Tabs
      defaultValue="profile"
      orientation="vertical"
      className="flex w-full gap-inset"
    >
      <TabsList variant={variant} className="w-40 shrink-0">
        <TabsTrigger value="profile">
          <UserIcon aria-hidden="true" />
          {m["tabs.profile"]()}
        </TabsTrigger>
        <TabsTrigger value="security">
          <ShieldCheckIcon aria-hidden="true" />
          {m["tabs.security"]()}
        </TabsTrigger>
        <TabsTrigger value="notifications" badge="۳">
          <BellIcon aria-hidden="true" />
          {m["tabs.notifications"]()}
        </TabsTrigger>
        <TabsTrigger value="billing">
          <CreditCardIcon aria-hidden="true" />
          {m["tabs.billing"]()}
        </TabsTrigger>
      </TabsList>
      <div className="min-w-0 flex-1 text-body">
        <TabsContent value="profile" className="mt-0">
          {m["tabs.profileDescription"]()}
        </TabsContent>
        <TabsContent value="security" className="mt-0">
          {m["tabs.securityDescription"]()}
        </TabsContent>
        <TabsContent value="notifications" className="mt-0">
          {m["tabs.notificationsDescription"]()}
        </TabsContent>
        <TabsContent value="billing" className="mt-0">
          {m["tabs.billingDescription"]()}
        </TabsContent>
      </div>
    </Tabs>
  );
}

export const Vertical: Story = {
  name: m["tabs.verticalStory"](),
  render: () => (
    <div className="flex w-full flex-col gap-section">
      <SettingsTabs variant="glass" />
      <SettingsTabs variant="ghost" />
      <SettingsTabs variant="underline" />
    </div>
  ),
};

export const Sizes: Story = {
  name: m["tabs.sizesStory"](),
  render: () => (
    <div className="flex w-full flex-col items-center gap-section">
      {(["sm", "md", "lg"] as const).map((size) => (
        <Tabs key={size} defaultValue="captions">
          <TabsList size={size}>
            <SampleTriggers />
          </TabsList>
        </Tabs>
      ))}
    </div>
  ),
};

export const IconsAndBadges: Story = {
  name: m["tabs.iconsBadgesStory"](),
  render: () => (
    <div className="flex w-full flex-col items-center gap-section">
      {(["glass", "tinted", "underline"] as const).map((variant) => (
        <Tabs key={variant} defaultValue="captions" className="w-full">
          <TabsList
            variant={variant}
            scrollable
            className="sm:justify-center"
          >
            <TabsTrigger value="captions">
              <SparklesIcon aria-hidden="true" />
              {m["tabs.captions"]()}
            </TabsTrigger>
            <TabsTrigger value="projects" badge="۱۲">
              <FolderIcon aria-hidden="true" />
              {m["tabs.allProjects"]()}
            </TabsTrigger>
            <TabsTrigger value="export">
              <DownloadIcon aria-hidden="true" />
              {m["tabs.export"]()}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      ))}
    </div>
  ),
};
