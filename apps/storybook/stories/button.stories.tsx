import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArrowLeftIcon,
  CheckIcon,
  PlayIcon,
  PlusIcon,
  SlidersHorizontalIcon,
  SparkleIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { Button } from "@perpix/ui/components/button";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "دکمه شیشه‌ای" },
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
        "plain",
      ],
    },
    shape: {
      control: "inline-radio",
      options: ["rounded", "pill"],
    },
    size: {
      control: "select",
      options: [
        "xs",
        "sm",
        "default",
        "lg",
        "xl",
        "icon-xs",
        "icon-sm",
        "icon",
        "icon-lg",
        "icon-xl",
      ],
    },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-section p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Button>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllVariants: Story = {
  name: "تمام متریال‌ها (All Variants)",
  render: () => (
    <div className="flex flex-col items-center gap-section">
      <div className="flex flex-wrap items-center justify-center gap-group">
        <Button variant="brand">
          <SparkleIcon aria-hidden="true" />
          شروع پروژه (Brand)
        </Button>
        <Button variant="tinted">
          <SparkleIcon aria-hidden="true" />
          ادامه کار (Tinted)
        </Button>
        <Button variant="glass">ذخیره تغییرات (Glass)</Button>
        <Button variant="outline">کریستالی (Outline)</Button>
        <Button variant="subtle">ابری مات (Subtle)</Button>
        <Button variant="success">
          <CheckIcon aria-hidden="true" />
          تایید موفق (Success)
        </Button>
        <Button variant="destructive">
          <TrashIcon aria-hidden="true" />
          حذف (Destructive)
        </Button>
        <Button variant="plain">
          ادامه (Plain)
          <ArrowLeftIcon aria-hidden="true" className="rtl:rotate-180" />
        </Button>
      </div>
    </div>
  ),
};

export const ShapesAndPills: Story = {
  name: "فرم‌های کپسولی و استاندارد (Shapes & Pills)",
  render: () => (
    <div className="flex flex-col items-center gap-section">
      <div className="flex flex-col items-center gap-group">
        <span className="text-footnote text-muted-foreground">
          فرم استاندارد (Rounded Control)
        </span>
        <div className="flex flex-wrap items-center gap-group">
          <Button variant="brand">دکمه استاندارد</Button>
          <Button variant="tinted">دکمه تینت</Button>
          <Button variant="glass">دکمه شیشه</Button>
          <Button variant="glass" size="icon" aria-label="افزودن">
            <PlusIcon aria-hidden="true" />
          </Button>
        </div>
      </div>
      <div className="flex flex-col items-center gap-group">
        <span className="text-footnote text-muted-foreground">
          فرم کپسولی / گرد (Pill / Capsule)
        </span>
        <div className="flex flex-wrap items-center gap-group">
          <Button variant="brand" shape="pill">
            <SparkleIcon aria-hidden="true" />
            تولید هوشمند
          </Button>
          <Button variant="tinted" shape="pill">
            ادامه ویرایش
          </Button>
          <Button variant="glass" shape="pill">
            پیش‌نمایش
          </Button>
          <Button variant="glass" shape="pill" size="icon" aria-label="پخش">
            <PlayIcon aria-hidden="true" />
          </Button>
          <Button
            variant="brand"
            shape="pill"
            size="icon"
            aria-label="تنظیمات"
          >
            <SlidersHorizontalIcon aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  ),
};

export const SizesScale: Story = {
  name: "مقیاس اندازه‌ها (Sizes xs to xl)",
  render: () => (
    <div className="flex flex-col items-center gap-section">
      <div className="flex flex-wrap items-center justify-center gap-group">
        <Button size="xs" variant="tinted">
          فوق‌کوچک (xs)
        </Button>
        <Button size="sm" variant="glass">
          کوچک (sm)
        </Button>
        <Button size="default" variant="glass">
          پیش‌فرض (default)
        </Button>
        <Button size="lg" variant="glass">
          بزرگ (lg)
        </Button>
        <Button size="xl" variant="brand">
          <SparkleIcon aria-hidden="true" />
          خیلی بزرگ (xl)
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-group">
        <Button size="icon-xs" variant="glass" aria-label="آیکون xs">
          <PlusIcon aria-hidden="true" />
        </Button>
        <Button size="icon-sm" variant="glass" aria-label="آیکون sm">
          <PlusIcon aria-hidden="true" />
        </Button>
        <Button size="icon" variant="glass" aria-label="آیکون default">
          <PlusIcon aria-hidden="true" />
        </Button>
        <Button size="icon-lg" variant="glass" aria-label="آیکون lg">
          <PlusIcon aria-hidden="true" />
        </Button>
        <Button
          size="icon-xl"
          variant="brand"
          shape="pill"
          aria-label="آیکون xl"
        >
          <PlayIcon aria-hidden="true" />
        </Button>
      </div>
    </div>
  ),
};

export const LoadingStates: Story = {
  name: "وضعیت در حال بارگذاری (Loading)",
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-group">
      <Button
        variant="brand"
        loading
        loadingText="در حال آماده‌سازی مدل AI..."
      >
        شروع تولید ویدیو
      </Button>
      <Button variant="tinted" loading loadingText="در حال ذخیره‌سازی...">
        ذخیره تغییرات
      </Button>
      <Button variant="glass" loading>
        پردازش هوش مصنوعی
      </Button>
      <Button
        variant="destructive"
        loading
        loadingText="در حال پاک‌سازی..."
      >
        حذف پروژه
      </Button>
      <Button
        variant="glass"
        size="icon"
        loading
        aria-label="در حال بارگذاری"
      />
      <Button
        variant="brand"
        shape="pill"
        size="icon"
        loading
        aria-label="در حال بارگذاری"
      />
    </div>
  ),
};

export const DisabledStates: Story = {
  name: "وضعیت غیرفعال (Disabled)",
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-group">
      <Button variant="brand" disabled>
        شروع پروژه (Brand)
      </Button>
      <Button variant="tinted" disabled>
        ادامه کار (Tinted)
      </Button>
      <Button variant="glass" disabled>
        ذخیره (Glass)
      </Button>
      <Button variant="outline" disabled>
        کریستالی (Outline)
      </Button>
      <Button variant="subtle" disabled>
        ابری مات (Subtle)
      </Button>
      <Button variant="success" disabled>
        تایید موفق (Success)
      </Button>
      <Button variant="destructive" disabled>
        حذف (Destructive)
      </Button>
      <Button variant="plain" disabled>
        انصراف (Plain)
      </Button>
    </div>
  ),
};
