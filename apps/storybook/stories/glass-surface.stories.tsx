import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CropIcon,
  CursorIcon,
  PlayIcon,
  SparkleIcon,
  TextTIcon,
} from "@phosphor-icons/react";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { GlassSurface } from "@perpix/ui/components/glass-surface";

const meta = {
  title: "Components/GlassSurface",
  component: GlassSurface,
  args: { intensity: "soft" },
  argTypes: {
    intensity: { control: "inline-radio", options: ["soft", "flat"] },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-section p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof GlassSurface>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <GlassSurface {...args} className="w-full max-w-sm p-inset-lg">
      <div className="flex flex-col gap-group">
        <div className="flex items-center justify-between">
          <span className="text-title-3 font-semibold text-foreground">
            استودیو پرپیکس
          </span>
          <Badge variant="brand" size="sm">
            پروژه جدید
          </Badge>
        </div>
        <p className="text-body text-muted-foreground">
          سطح شیشه‌ای مایع با بازتاب نور محیطی و شکست رنگ‌های پس‌زمینه.
        </p>
        <div className="mt-2 flex gap-group">
          <Button variant="tinted" size="sm">
            شروع تولید
          </Button>
          <Button variant="glass" size="sm">
            پیش‌نمایش
          </Button>
        </div>
      </div>
    </GlassSurface>
  ),
};

export const Soft: Story = {
  name: "شیشه‌ای نرم (Soft Glass)",
  render: (args) => (
    <GlassSurface {...args} className="w-full max-w-sm p-inset-lg">
      <div className="flex flex-col gap-group">
        <div className="flex items-center justify-between">
          <span className="text-title-3 font-semibold text-foreground">
            استودیو پرپیکس
          </span>
          <Badge variant="brand" size="sm">
            پروژه جدید
          </Badge>
        </div>
        <p className="text-body text-muted-foreground">
          سطح شیشه‌ای مایع با بازتاب نور محیطی و شکست رنگ‌های پس‌زمینه.
        </p>
        <div className="mt-2 flex gap-group">
          <Button variant="tinted" size="sm">
            شروع تولید
          </Button>
          <Button variant="glass" size="sm">
            پیش‌نمایش
          </Button>
        </div>
      </div>
    </GlassSurface>
  ),
};

export const Flat: Story = {
  name: "شیشه‌ای مات (Flat Glass)",
  args: { intensity: "flat" },
  render: (args) => (
    <GlassSurface {...args} className="w-full max-w-sm p-inset-lg">
      <div className="flex flex-col gap-group">
        <span className="text-title-3 font-semibold text-foreground">
          حالت فلت (Flat Glass)
        </span>
        <p className="text-body text-muted-foreground">
          مناسب برای قرارگیری روی ویدیوی در حال پخش یا بوم گرافیکی فعال بدون
          افکت بلور سنگین.
        </p>
      </div>
    </GlassSurface>
  ),
};

export const FloatingToolbar: Story = {
  name: "نوار ابزار شناور (Floating Toolbar)",
  render: () => (
    <GlassSurface
      role="toolbar"
      aria-label="نوار ابزار ویرایش"
      className="flex max-w-full items-center gap-1 overflow-x-auto no-scrollbar rounded-full p-1.5 shadow-overlay"
    >
      <Button variant="plain" size="icon" aria-label="انتخاب">
        <CursorIcon size={20} aria-hidden="true" />
      </Button>
      <Button variant="plain" size="icon" aria-label="برش">
        <CropIcon size={20} aria-hidden="true" />
      </Button>
      <Button variant="plain" size="icon" aria-label="متن">
        <TextTIcon size={20} aria-hidden="true" />
      </Button>
      <div
        role="separator"
        aria-orientation="vertical"
        className="mx-1 h-5 w-px shrink-0 bg-border/60"
      />
      <Button
        variant="tinted"
        size="sm"
        className="shrink-0 gap-1.5 rounded-full"
      >
        <SparkleIcon size={16} aria-hidden="true" />
        تولید هوشمند
      </Button>
      <Button
        variant="glass"
        size="icon"
        aria-label="پخش"
        className="shrink-0 rounded-full"
      >
        <PlayIcon size={18} aria-hidden="true" />
      </Button>
    </GlassSurface>
  ),
};

function CanvasBusyDemo() {
  const [busy, setBusy] = useState(false);

  return (
    <div
      data-canvas-busy={busy ? "" : undefined}
      className="flex w-full max-w-sm flex-col items-center gap-group"
    >
      <Button
        variant={busy ? "tinted" : "glass"}
        size="sm"
        onClick={() => setBusy((prev) => !prev)}
      >
        {busy ? "توقف پخش / درگ کانواس" : "شبیه‌سازی کانواس فعال (data-canvas-busy)"}
      </Button>

      <GlassSurface intensity="soft" className="w-full p-inset-lg">
        <span className="block text-headline font-semibold text-foreground">
          {busy ? "حالت خودکار Flat فعال است" : "حالت عادی Soft Blur"}
        </span>
        <p className="mt-1 text-body text-muted-foreground">
          هنگام فعال بودن صفت `data-canvas-busy` روی والد، بلور برای حفظ نرخ فریم
          به‌صورت خودکار متوقف می‌شود.
        </p>
      </GlassSurface>
    </div>
  );
}

export const CanvasBusyFallback: Story = {
  name: "کاهش بلور خودکار در کانواس فعال (Canvas Busy)",
  render: () => <CanvasBusyDemo />,
};
