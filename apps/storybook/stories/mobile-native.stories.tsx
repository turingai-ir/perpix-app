import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  HouseIcon,
  VideoCameraIcon,
  FolderSimpleIcon,
  UserIcon,
  SparkleIcon,
  SlidersHorizontalIcon,
  TrashIcon,
  CheckIcon,
  PlayIcon,
  DotsThreeVerticalIcon,
} from "@phosphor-icons/react";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@perpix/ui/components/sheet";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@perpix/ui/components/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@perpix/ui/components/dropdown-menu";
import { m } from "../i18n";

const meta = {
  title: "Experience/Mobile Native App",
  parameters: {
    layout: "fullscreen",
    viewport: {
      defaultViewport: "iphone15",
    },
  },
} satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

function MobileAppExperienceView() {
  const [activeTab, setActiveTab] = useState<
    "home" | "studio" | "projects" | "profile"
  >("studio");
  const [selectedStyle, setSelectedStyle] = useState(
    m["mobileNative.styleModernTypewriter"](),
  );

  return (
    <div className="relative mx-auto flex h-dvh max-w-[390px] flex-col overflow-hidden bg-background text-foreground shadow-2xl">
      {/* Top Floating Glass Navigation Bar (Safe Area Top) */}
      <header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between border-b glass border-border/40 px-4">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-control bg-primary text-headline font-bold text-primary-foreground">
            P
          </span>
          <span className="text-headline font-semibold">
            {m["mobileNative.perpixStudio"]()}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <Sheet>
            <SheetTrigger
              render={
                <Button
                  variant="glass"
                  size="icon-sm"
                  aria-label={m["mobileNative.studioSettings"]()}
                />
              }
            >
              <SlidersHorizontalIcon size={18} />
            </SheetTrigger>
            <SheetContent side="bottom" closeLabel={m["common.close"]()}>
              <SheetHeader>
                <SheetTitle>
                  {m["mobileNative.aiCaptionSettingsTitle"]()}
                </SheetTitle>
                <SheetDescription>
                  {m["mobileNative.aiCaptionSettingsDescription"]()}
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-group py-2">
                {[
                  m["mobileNative.styleModernTypewriter"](),
                  m["mobileNative.stylePopupWords"](),
                  m["mobileNative.styleNeonGlassBubble"](),
                  m["mobileNative.styleFormalCorporate"](),
                ].map((style) => (
                  <Button
                    key={style}
                    variant={selectedStyle === style ? "tinted" : "glass"}
                    className="justify-between text-body"
                    onClick={() => {
                      triggerHaptic("selection");
                      setSelectedStyle(style);
                    }}
                  >
                    <span>{style}</span>
                    {selectedStyle === style ? (
                      <CheckIcon size={18} weight="bold" />
                    ) : null}
                  </Button>
                ))}
              </div>

              <SheetFooter>
                <SheetClose
                  render={<Button variant="brand" className="w-full" />}
                >
                  {m["mobileNative.saveAndApplySettings"]()}
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="plain"
                  size="icon-sm"
                  aria-label={m["mobileNative.moreOptions"]()}
                />
              }
            >
              <DotsThreeVerticalIcon size={20} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <SparkleIcon size={16} />
                {m["mobileNative.autoAudioOptimization"]()}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <TrashIcon size={16} />
                {m["mobileNative.clearHistory"]()}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Scrollable Content Body with native touch momentum */}
      <main className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 pb-28">
        {/* Hero Video Preview Card */}
        <Card
          variant="glass"
          className="space-y-3 overflow-hidden p-4 shadow-raised"
        >
          <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-control bg-neutral-900">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <Button
              variant="brand"
              shape="pill"
              size="icon-lg"
              aria-label={m["mobileNative.playPreview"]()}
              className="z-10 shadow-overlay"
            >
              <PlayIcon size={26} weight="fill" />
            </Button>
            <div className="absolute start-3 end-3 bottom-2.5 flex items-center justify-between text-caption text-white/90">
              <span className="font-medium">
                {m["mobileNative.samplePlaybackTime"]()}
              </span>
              <span className="rounded-full bg-white/20 px-2 py-0.5 backdrop-blur-md">
                1080p 60fps
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-title-3 font-semibold">
              {m["mobileNative.sampleProjectName"]()}
            </h2>
            <p className="text-body text-muted-foreground">
              {m["mobileNative.activeStyleLabel"]()}{" "}
              <span className="font-medium text-foreground">
                {selectedStyle}
              </span>
            </p>
          </div>

          <div className="flex gap-2 pt-1">
            <Button variant="brand" className="flex-1 gap-1.5">
              <SparkleIcon size={18} />
              {m["common.aiSubtitleGeneration"]()}
            </Button>

            <Dialog>
              <DialogTrigger
                render={
                  <Button
                    variant="destructive"
                    size="icon"
                    aria-label={m["common.deleteProject"]()}
                  />
                }
              >
                <TrashIcon size={18} />
              </DialogTrigger>
              <DialogContent closeLabel={m["common.close"]()}>
                <DialogHeader>
                  <DialogTitle>
                    {m["mobileNative.deleteProjectTitle"]()}
                  </DialogTitle>
                  <DialogDescription>
                    {m["mobileNative.deleteProjectDescription"]()}
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="destructive">
                    {m["mobileNative.confirmDelete"]()}
                  </Button>
                  <DialogClose render={<Button variant="glass" />}>
                    {m["common.cancel"]()}
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </Card>

        {/* Quick Action Chips (Horizontal native snap carousel with no scrollbar) */}
        <div className="space-y-2">
          <h3 className="text-headline font-semibold text-muted-foreground">
            {m["mobileNative.quickTouchTools"]()}
          </h3>
          <div className="-mx-4 no-scrollbar flex scroll-snap-x gap-2.5 overflow-x-auto overscroll-x-contain px-4 pb-1">
            <Button
              variant="glass"
              className="h-16 min-w-[130px] shrink-0 scroll-snap-start flex-col items-center justify-center gap-1 rounded-control text-footnote"
              onClick={() => triggerHaptic("light")}
            >
              <SparkleIcon size={20} className="text-primary" />
              <span>{m["mobileNative.trimSilences"]()}</span>
            </Button>
            <Button
              variant="glass"
              className="h-16 min-w-[155px] shrink-0 scroll-snap-start flex-col items-center justify-center gap-1 rounded-control text-footnote"
              onClick={() => triggerHaptic("light")}
            >
              <VideoCameraIcon size={20} className="text-cyan-500" />
              <span>{m["mobileNative.verticalFrame"]()}</span>
            </Button>
            <Button
              variant="glass"
              className="h-16 min-w-[130px] shrink-0 scroll-snap-start flex-col items-center justify-center gap-1 rounded-control text-footnote"
              onClick={() => triggerHaptic("light")}
            >
              <SparkleIcon size={20} className="text-accent-pink" />
              <span>{m["common.liveTranslation"]()}</span>
            </Button>
          </div>
        </div>

        {/* Recent Transcripts List */}
        <div className="space-y-2">
          <h3 className="text-headline font-semibold text-muted-foreground">
            {m["mobileNative.recentCaptionSegments"]()}
          </h3>
          {[
            {
              time: m["mobileNative.sampleTimeOne"](),
              text: m["mobileNative.sampleCaptionOne"](),
            },
            {
              time: m["mobileNative.sampleTimeTwo"](),
              text: m["mobileNative.sampleCaptionTwo"](),
            },
            {
              time: m["mobileNative.sampleTimeThree"](),
              text: m["mobileNative.sampleCaptionThree"](),
            },
          ].map((item, idx) => (
            <Card
              variant="glass"
              key={idx}
              className="flex items-start gap-3 p-3 text-body"
            >
              <span className="shrink-0 rounded bg-primary/10 px-2 py-0.5 text-caption font-semibold text-primary">
                {item.time}
              </span>
              <p className="flex-1 text-body leading-relaxed">{item.text}</p>
            </Card>
          ))}
        </div>
      </main>

      {/* Fixed Floating Bottom Tab Bar (Safe Area Bottom) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[390px] border-t glass border-border/40 pt-1.5 pb-[max(env(safe-area-inset-bottom),0.75rem)]">
        <div className="grid grid-cols-4 items-center justify-items-center">
          <Button
            variant="plain"
            className={`flex h-12 w-full flex-col items-center justify-center gap-0.5 rounded-none text-caption ${
              activeTab === "home"
                ? "font-semibold text-primary"
                : "text-muted-foreground"
            }`}
            onClick={() => {
              triggerHaptic("selection");
              setActiveTab("home");
            }}
          >
            <HouseIcon
              size={22}
              weight={activeTab === "home" ? "fill" : "regular"}
            />
            <span>{m["common.home"]()}</span>
          </Button>

          <Button
            variant="plain"
            className={`flex h-12 w-full flex-col items-center justify-center gap-0.5 rounded-none text-caption ${
              activeTab === "studio"
                ? "font-semibold text-primary"
                : "text-muted-foreground"
            }`}
            onClick={() => {
              triggerHaptic("selection");
              setActiveTab("studio");
            }}
          >
            <VideoCameraIcon
              size={22}
              weight={activeTab === "studio" ? "fill" : "regular"}
            />
            <span>{m["common.studio"]()}</span>
          </Button>

          <Button
            variant="plain"
            className={`flex h-12 w-full flex-col items-center justify-center gap-0.5 rounded-none text-caption ${
              activeTab === "projects"
                ? "font-semibold text-primary"
                : "text-muted-foreground"
            }`}
            onClick={() => {
              triggerHaptic("selection");
              setActiveTab("projects");
            }}
          >
            <FolderSimpleIcon
              size={22}
              weight={activeTab === "projects" ? "fill" : "regular"}
            />
            <span>{m["common.projects"]()}</span>
          </Button>

          <Button
            variant="plain"
            className={`flex h-12 w-full flex-col items-center justify-center gap-0.5 rounded-none text-caption ${
              activeTab === "profile"
                ? "font-semibold text-primary"
                : "text-muted-foreground"
            }`}
            onClick={() => {
              triggerHaptic("selection");
              setActiveTab("profile");
            }}
          >
            <UserIcon
              size={22}
              weight={activeTab === "profile" ? "fill" : "regular"}
            />
            <span>{m["common.account"]()}</span>
          </Button>
        </div>
      </nav>
    </div>
  );
}

export const MobileAppExperience: Story = {
  render: () => <MobileAppExperienceView />,
};
