import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArrowsClockwiseIcon,
  CheckCircleIcon,
  PlayIcon,
  SparkleIcon,
} from "@phosphor-icons/react";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { GlassSurface } from "@perpix/ui/components/glass-surface";
import { Skeleton, SkeletonText } from "@perpix/ui/components/skeleton";

const meta = {
  title: "Components/Skeleton",
  component: Skeleton,
  args: {
    variant: "glass",
    shape: "rounded",
    animation: "shimmer",
    className: "h-12 w-full",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["glass", "tinted", "card", "subtle"],
    },
    shape: {
      control: "inline-radio",
      options: ["rounded", "card", "pill", "text"],
    },
    animation: {
      control: "inline-radio",
      options: ["shimmer", "pulse", "none"],
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[50vh] w-full max-w-lg flex-col items-center justify-center gap-6 p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Skeleton>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Default: Story = {
  render: () => (
    <GlassSurface className="w-full space-y-4 rounded-card p-inset-lg">
      <div className="flex items-center gap-3">
        <Skeleton shape="pill" className="size-12" />
        <div className="flex-1 space-y-2">
          <Skeleton shape="text" className="h-4 w-2/5" />
          <Skeleton shape="text" className="h-3 w-3/5" />
        </div>
      </div>
      <SkeletonText lines={3} />
    </GlassSurface>
  ),
};

export const ShimmerAndPulse: Story = {
  name: "حالت‌های انیمیشن (Shimmer & Pulse)",
  render: () => (
    <GlassSurface className="w-full space-y-6 rounded-card p-inset-lg">
      <div className="space-y-2">
        <div className="flex justify-between text-caption font-medium text-foreground">
          <span>شیمر شیشه‌ای (Shimmer - پیش‌فرض)</span>
          <span className="text-primary">موج بازتاب نور</span>
        </div>
        <Skeleton shape="card" animation="shimmer" className="h-16 w-full" />
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-caption font-medium text-foreground">
          <span>پالس نرم (Pulse)</span>
          <span className="text-muted-foreground">تغییر نرم شفافیت</span>
        </div>
        <Skeleton shape="card" animation="pulse" className="h-16 w-full" />
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-caption font-medium text-foreground">
          <span>بدون انیمیشن (Static)</span>
          <span className="text-muted-foreground">حالت ثابت</span>
        </div>
        <Skeleton shape="card" animation="none" className="h-16 w-full" />
      </div>
    </GlassSurface>
  ),
};

export const Variants: Story = {
  name: "تمام متریال‌ها (Variants)",
  render: () => (
    <GlassSurface className="w-full space-y-4 rounded-card p-inset-lg">
      <div className="space-y-1.5">
        <span className="text-caption font-medium text-foreground">
          Glass (پیش‌فرض)
        </span>
        <Skeleton variant="glass" className="h-12 w-full" />
      </div>

      <div className="space-y-1.5">
        <span className="text-caption font-medium text-foreground">
          Tinted (تینت برند پرپیکس)
        </span>
        <Skeleton variant="tinted" className="h-12 w-full" />
      </div>

      <div className="space-y-1.5">
        <span className="text-caption font-medium text-foreground">
          Card (سطح کارت)
        </span>
        <Skeleton variant="card" className="h-12 w-full" />
      </div>

      <div className="space-y-1.5">
        <span className="text-caption font-medium text-foreground">
          Subtle (ملایم)
        </span>
        <Skeleton variant="subtle" className="h-12 w-full" />
      </div>
    </GlassSurface>
  ),
};

export const VideoProjectCardSkeleton: Story = {
  name: "پیش‌نمایش کارت ویدیو (Project Card Skeleton)",
  render: () => (
    <GlassSurface className="w-full max-w-sm space-y-3.5 rounded-card p-inset">
      <div className="relative aspect-video w-full overflow-hidden rounded-control">
        <Skeleton shape="rounded" className="size-full" />
        <div className="absolute top-2.5 end-2.5">
          <Skeleton shape="pill" className="h-6 w-16" />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Skeleton shape="text" className="h-4 w-3/5" />
          <Skeleton shape="pill" className="size-6" />
        </div>
        <SkeletonText lines={2} gap="gap-1.5" />
      </div>

      <div className="flex items-center gap-2 pt-1">
        <Skeleton
          shape="rounded"
          className="h-9 flex-1 pointer-coarse:h-11"
        />
        <Skeleton shape="rounded" className="size-9 pointer-coarse:size-11" />
      </div>
    </GlassSurface>
  ),
};

function LoadingToggleDemo() {
  const [loading, setLoading] = useState(true);

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-footnote font-medium text-muted-foreground">
          شبیه‌سازی دریافت اطلاعات از سرور
        </span>
        <Button
          variant="tinted"
          size="sm"
          onClick={() => setLoading(!loading)}
        >
          <ArrowsClockwiseIcon aria-hidden="true" className="size-4" />
          {loading ? "نمایش محتوای واقعی" : "مشاهده حالت لودینگ"}
        </Button>
      </div>

      <GlassSurface
        aria-busy={loading}
        className="rounded-card p-inset-lg"
      >
        {loading ? (
          <div role="status" className="space-y-4">
            <span className="sr-only">در حال بارگذاری اطلاعات پروژه...</span>
            <div className="flex items-center gap-3.5">
              <Skeleton shape="pill" className="size-14" />
              <div className="flex-1 space-y-2">
                <Skeleton shape="text" className="h-5 w-1/3" />
                <Skeleton shape="text" className="h-3.5 w-1/2" />
              </div>
            </div>
            <SkeletonText lines={3} />
            <div className="flex gap-2 pt-2">
              <Skeleton
                shape="rounded"
                className="h-8 w-28 pointer-coarse:h-11"
              />
              <Skeleton
                shape="rounded"
                className="h-8 w-24 pointer-coarse:h-11"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="flex size-14 items-center justify-center rounded-full bg-linear-to-tr from-accent-violet to-accent-pink text-night-foreground shadow-raised">
                <SparkleIcon size={28} aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-headline font-semibold text-foreground">
                    پروژه استودیو ویدیو
                  </h3>
                  <Badge variant="brand" size="sm">
                    هوش مصنوعی
                  </Badge>
                </div>
                <p className="text-caption text-muted-foreground">
                  ایجاد شده در ۲۴ نوامبر ۲۰۲۶ • نسخه ۱.۴
                </p>
              </div>
            </div>

            <p className="text-footnote leading-relaxed text-foreground/90">
              این پروژه شامل تولید خودکار زیرنویس هوشمند و همگام‌سازی کلمه‌ها
              در میلی‌ثانیه برای شبکه‌های اجتماعی است.
            </p>

            <div className="flex gap-2 pt-1">
              <Button variant="brand" size="sm">
                <PlayIcon aria-hidden="true" className="size-4" />
                اجرای پیش‌نمایش
              </Button>
              <Button variant="outline" size="sm">
                <CheckCircleIcon aria-hidden="true" className="size-4" />
                دانلود زیرنویس
              </Button>
            </div>
          </div>
        )}
      </GlassSurface>
    </div>
  );
}

export const InteractiveToggle: Story = {
  name: "تغییر وضعیت بارگذاری (Interactive Toggle)",
  render: () => <LoadingToggleDemo />,
};
