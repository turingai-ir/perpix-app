import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArrowClockwiseIcon,
  CheckCircleIcon,
  PlayIcon,
  SparkleIcon,
} from "@phosphor-icons/react";
import { Button } from "@perpix/ui/components/button";
import { GlassSurface } from "@perpix/ui/components/glass-surface";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@perpix/ui/components/progress";

const meta = {
  title: "Components/Progress",
  component: Progress,
  args: {
    variant: "brand",
    size: "default",
    shape: "pill",
    value: 65,
  },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "brand",
        "tinted",
        "glass",
        "success",
        "warning",
        "destructive",
        "accent",
      ],
    },
    size: {
      control: "inline-radio",
      options: ["xs", "sm", "default", "lg"],
    },
    shape: {
      control: "inline-radio",
      options: ["pill", "rounded"],
    },
    value: {
      control: { type: "range", min: 0, max: 100, step: 5 },
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[50vh] w-full max-w-md flex-col items-center justify-center gap-6 p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Progress>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <GlassSurface className="w-full rounded-card p-inset-lg">
      <Progress
        variant={args.variant}
        size={args.size}
        shape={args.shape}
        value={args.value}
      >
        <div className="flex items-center justify-between">
          <ProgressLabel>پیشرفت پردازش پروژه</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </GlassSurface>
  ),
};

export const Default: Story = {
  render: () => (
    <GlassSurface className="w-full space-y-4 rounded-card p-inset-lg">
      <Progress value={65}>
        <div className="flex items-center justify-between">
          <ProgressLabel>پیش‌فرض برند</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={20}>
        <div className="flex items-center justify-between">
          <ProgressLabel>شروع کار</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={100} variant="success">
        <div className="flex items-center justify-between">
          <ProgressLabel>تکمیل موفق</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </GlassSurface>
  ),
};

export const WithLabels: Story = {
  name: "همراه با برچسب و مقدار (With Labels)",
  render: () => (
    <GlassSurface className="w-full space-y-5 rounded-card p-inset-lg">
      <Progress value={72} variant="tinted">
        <div className="flex items-center justify-between">
          <ProgressLabel className="flex items-center gap-1.5">
            <SparkleIcon
              aria-hidden="true"
              className="size-4 animate-pulse text-primary motion-reduce:animate-none"
            />
            تولید زیرنویس با هوش مصنوعی
          </ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={45} variant="brand">
        <div className="flex items-center justify-between">
          <ProgressLabel>رندر و پردازش فریم‌های ویدیو</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack size="lg">
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={100} variant="success">
        <div className="flex items-center justify-between">
          <ProgressLabel className="flex items-center gap-1.5 text-success">
            <CheckCircleIcon aria-hidden="true" className="size-4" />
            ذخیره‌سازی در فضای ابری
          </ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack size="sm">
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </GlassSurface>
  ),
};

export const Indeterminate: Story = {
  name: "حالت نامعین (Indeterminate)",
  render: () => (
    <GlassSurface className="w-full space-y-5 rounded-card p-inset-lg">
      <Progress value={null} variant="brand">
        <div className="flex items-center justify-between">
          <ProgressLabel className="flex items-center gap-1.5">
            <SparkleIcon
              aria-hidden="true"
              className="size-4 animate-pulse text-accent-violet motion-reduce:animate-none"
            />
            اتصال به خوشه پردازشی GPU...
          </ProgressLabel>
          <span className="text-caption text-muted-foreground">
            در حال انتظار
          </span>
        </div>
        <ProgressTrack size="default">
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={null} variant="tinted">
        <div className="flex items-center justify-between">
          <ProgressLabel>بررسی و اعتبارسنجی فایل ویدیو</ProgressLabel>
          <span className="text-caption text-muted-foreground">پیوسته</span>
        </div>
        <ProgressTrack size="sm">
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </GlassSurface>
  ),
};

export const AllVariants: Story = {
  name: "تمام متریال‌ها (All Variants)",
  render: () => (
    <GlassSurface className="w-full space-y-4 rounded-card p-inset-lg">
      <Progress value={80} variant="brand">
        <div className="flex items-center justify-between">
          <ProgressLabel>Brand (گرادیان برند)</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={65} variant="tinted">
        <div className="flex items-center justify-between">
          <ProgressLabel>Tinted (بنفش پرپیکس)</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={100} variant="success">
        <div className="flex items-center justify-between">
          <ProgressLabel>Success (موفقیت)</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={85} variant="warning">
        <div className="flex items-center justify-between">
          <ProgressLabel>Warning (هشدار)</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={95} variant="destructive">
        <div className="flex items-center justify-between">
          <ProgressLabel>Destructive (خطا / ظرفیت)</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={55} variant="accent">
        <div className="flex items-center justify-between">
          <ProgressLabel>Accent (آسمانی درخشان)</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={40} variant="glass">
        <div className="flex items-center justify-between">
          <ProgressLabel>Glass (خنثی خوانا)</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </GlassSurface>
  ),
};

export const AllSizes: Story = {
  name: "همه سایزها (All Sizes)",
  render: () => (
    <GlassSurface className="w-full space-y-4 rounded-card p-inset-lg">
      <Progress value={60} size="xs" variant="tinted">
        <div className="flex items-center justify-between">
          <ProgressLabel>باریک (xs - 6px)</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={60} size="sm" variant="brand">
        <div className="flex items-center justify-between">
          <ProgressLabel>کوچک (sm - 8px)</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={60} size="default" variant="tinted">
        <div className="flex items-center justify-between">
          <ProgressLabel>استاندارد (default - 12px)</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={60} size="lg" variant="brand">
        <div className="flex items-center justify-between">
          <ProgressLabel>بزرگ (lg - 18px)</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </GlassSurface>
  ),
};

function SimulationDemo() {
  const [val, setVal] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setVal((prev) => {
        if (prev >= 100) {
          setRunning(false);
          return 100;
        }
        return prev + 5;
      });
    }, 150);
    return () => clearInterval(interval);
  }, [running]);

  const handleReset = () => {
    setVal(0);
    setRunning(false);
  };

  const isDone = val === 100;

  return (
    <GlassSurface className="w-full space-y-5 rounded-card p-inset-lg">
      <Progress value={val} variant={isDone ? "success" : "brand"}>
        <div className="flex items-center justify-between">
          <ProgressLabel className="flex items-center gap-1.5">
            {isDone ? (
              <CheckCircleIcon
                aria-hidden="true"
                className="size-4 text-success"
              />
            ) : (
              <SparkleIcon
                aria-hidden="true"
                className="size-4 animate-pulse text-primary motion-reduce:animate-none"
              />
            )}
            {isDone
              ? "پردازش با موفقیت انجام شد"
              : "شبیه‌سازی آپلود و پردازش مدیا"}
          </ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack size="lg">
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <div className="flex gap-group">
        <Button
          variant="tinted"
          size="sm"
          disabled={running || isDone}
          onClick={() => setRunning(true)}
        >
          <PlayIcon aria-hidden="true" className="size-4" />
          شروع پردازش
        </Button>
        <Button variant="outline" size="sm" onClick={handleReset}>
          <ArrowClockwiseIcon aria-hidden="true" className="size-4" />
          بازنشانی
        </Button>
      </div>
    </GlassSurface>
  );
}

export const InteractiveSimulation: Story = {
  name: "شبیه‌سازی تعاملی (Interactive Simulation)",
  render: () => <SimulationDemo />,
};
