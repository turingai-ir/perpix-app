import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckIcon, SparkleIcon, TrashIcon } from "@phosphor-icons/react";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";

const meta = {
  title: "Components/Badge",
  component: Badge,
  args: {
    variant: "glass",
    shape: "pill",
    size: "default",
    dot: false,
    dotVariant: "default",
    removable: false,
    interactive: false,
    children: "نسل جدید AI",
  },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "glass",
        "tinted",
        "brand",
        "success",
        "destructive",
        "outline",
        "subtle",
      ],
    },
    shape: {
      control: "inline-radio",
      options: ["pill", "rounded"],
    },
    size: {
      control: "inline-radio",
      options: ["sm", "default", "lg"],
    },
    dot: { control: "boolean" },
    dotVariant: {
      control: "select",
      options: ["default", "success", "destructive", "warning", "brand"],
    },
    removable: { control: "boolean" },
    interactive: { control: "boolean" },
    count: { control: "number" },
    overflowCount: { control: "number" },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-6 p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Badge>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllVariants: Story = {
  name: "تمام متریال‌ها (All Variants)",
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-group">
      <Badge variant="brand">
        <SparkleIcon aria-hidden="true" />
        نسل جدید AI
      </Badge>
      <Badge variant="tinted">در حال پردازش</Badge>
      <Badge variant="glass">نسخه پیش‌نمایش</Badge>
      <Badge variant="success">
        <CheckIcon aria-hidden="true" />
        تکمیل شد
      </Badge>
      <Badge variant="destructive">
        <TrashIcon aria-hidden="true" />
        رد شده
      </Badge>
      <Badge variant="outline">پیش‌نویس</Badge>
      <Badge variant="subtle">غیرفعال</Badge>
    </div>
  ),
};

export const StatusDots: Story = {
  name: "نقاط وضعیت (Status Dots)",
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-group">
      <Badge variant="glass" dot dotVariant="success">
        سیستم آنلاین (GPU Active)
      </Badge>
      <Badge variant="glass" dot dotVariant="brand">
        در حال تولید خروجی
      </Badge>
      <Badge variant="glass" dot dotVariant="warning">
        در انتظار تایید کاربر
      </Badge>
      <Badge variant="glass" dot dotVariant="destructive">
        خطای سرور ابری
      </Badge>
      <Badge variant="subtle" dot dotVariant="default">
        حالت آفلاین
      </Badge>
    </div>
  ),
};

function FilterChips() {
  const initialChips = [
    "زیرنویس فارسی",
    "کیفیت 4K",
    "انیمیشن تیک‌تاک",
    "قالب وزیرمتن",
  ];
  const [chips, setChips] = useState(initialChips);

  return (
    <div className="flex flex-col items-center gap-group">
      <div className="flex flex-wrap items-center justify-center gap-group">
        {chips.map((chip) => (
          <Badge
            key={chip}
            variant="tinted"
            shape="pill"
            removable
            removeLabel={`حذف ${chip}`}
            onRemove={() => setChips((prev) => prev.filter((c) => c !== chip))}
          >
            {chip}
          </Badge>
        ))}
      </div>
      {chips.length === 0 ? (
        <Button
          variant="plain"
          size="sm"
          onClick={() => setChips(initialChips)}
        >
          بازنشانی فیلترها
        </Button>
      ) : null}
    </div>
  );
}

export const RemovableChips: Story = {
  name: "تگ‌های قابل حذف (Removable Chips)",
  render: () => <FilterChips />,
};

function InteractiveChipsDemo() {
  const [selected, setSelected] = useState<"ai" | "template">("ai");

  return (
    <div className="flex flex-wrap items-center justify-center gap-group">
      <Badge
        variant={selected === "ai" ? "brand" : "glass"}
        interactive
        shape="pill"
        aria-pressed={selected === "ai"}
        onClick={() => setSelected("ai")}
      >
        + فیلتر هوش مصنوعی
      </Badge>
      <Badge
        variant={selected === "template" ? "brand" : "glass"}
        interactive
        shape="rounded"
        aria-pressed={selected === "template"}
        onClick={() => setSelected("template")}
      >
        ذخیره به عنوان الگو
      </Badge>
    </div>
  );
}

export const InteractiveChips: Story = {
  name: "چیپ‌های تعاملی کیبوردی (Interactive Chips)",
  render: () => <InteractiveChipsDemo />,
};

export const ShapesAndSizes: Story = {
  name: "فرم‌ها و سایزها (Shapes & Sizes)",
  render: () => (
    <div className="flex flex-col items-center gap-section">
      <div className="flex flex-wrap items-center justify-center gap-group">
        <Badge shape="pill" size="sm">
          کوچک کپسولی
        </Badge>
        <Badge shape="pill" size="default">
          متوسط کپسولی
        </Badge>
        <Badge shape="pill" size="lg">
          بزرگ کپسولی
        </Badge>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-group">
        <Badge shape="rounded" size="sm">
          کوچک استاندارد
        </Badge>
        <Badge shape="rounded" size="default">
          متوسط استاندارد
        </Badge>
        <Badge shape="rounded" size="lg">
          بزرگ استاندارد
        </Badge>
      </div>
    </div>
  ),
};

export const CountBadges: Story = {
  name: "شمارنده عددی و سرریز (Numeric Counts & Overflow)",
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-group">
      <Badge variant="tinted" count={5}>
        پیام‌های جدید
      </Badge>
      <Badge variant="destructive" count={42} shape="pill" />
      <Badge
        variant="destructive"
        count={120}
        overflowCount={99}
        shape="pill"
      />
      <Badge variant="glass" count={1500} overflowCount={999}>
        دیدگاه‌ها
      </Badge>
    </div>
  ),
};
