import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Typography,
  TypographyBlockquote,
  TypographyCode,
  TypographyKbd,
  TypographyLead,
  TypographyList,
  TypographyMark,
} from "@perpix/ui/components/typography";

const TYPE_ROLES = [
  "large-title",
  "title-1",
  "title-2",
  "title-3",
  "headline",
  "body",
  "subhead",
  "footnote",
  "caption",
] as const;

const TONES = [
  "default",
  "muted",
  "primary",
  "success",
  "warning",
  "destructive",
] as const;

const meta = {
  title: "Components/Typography",
  component: Typography,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <div className="w-full max-w-2xl">
          <Story />
        </div>
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: "select",
      options: [...TYPE_ROLES],
    },
    tone: {
      control: "select",
      options: [...TONES, "inherit"],
    },
    weight: {
      control: "select",
      options: ["normal", "medium", "semibold", "bold"],
    },
    align: {
      control: "select",
      options: ["start", "center", "end"],
    },
    decoration: {
      control: "select",
      options: ["none", "underline", "line-through"],
    },
    wrap: {
      control: "select",
      options: ["normal", "balance", "pretty", "nowrap"],
    },
    gradient: {
      control: "boolean",
    },
    italic: {
      control: "boolean",
    },
    truncate: {
      control: "boolean",
    },
    numeric: {
      control: "boolean",
    },
    selectable: {
      control: "boolean",
    },
  },
  args: {
    variant: "body",
    tone: "default",
    children: "طراحی هوشمند تصاویر و زیرنویس با کیفیت استودیویی در پرپیکس",
  },
} satisfies Meta<typeof Typography>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const TypeScale: Story = {
  render: () => (
    <div className="flex flex-col gap-block rounded-card bg-card p-inset shadow-raised">
      {TYPE_ROLES.map((role) => (
        <div
          key={role}
          className="flex flex-col gap-1 border-b border-border/50 pb-3 last:border-b-0 last:pb-0"
        >
          <Typography variant="caption" tone="muted" dir="ltr" align="start">
            {role}
          </Typography>
          <Typography variant={role}>
            پردازش هوشمند تصویر و ویدیو در استودیو پرپیکس
          </Typography>
        </div>
      ))}
    </div>
  ),
};

export const SemanticTones: Story = {
  render: () => (
    <div className="flex flex-col gap-group rounded-card bg-card p-inset shadow-raised">
      {TONES.map((tone) => (
        <Typography key={tone} variant="headline" tone={tone}>
          رنگ معنایی ({tone}): وضعیت فعلی سیستم و پیام راهنما
        </Typography>
      ))}
    </div>
  ),
};

export const RichContentAndParts: Story = {
  render: () => (
    <article className="flex flex-col gap-block rounded-card bg-card p-inset-lg shadow-raised">
      <div className="flex flex-col gap-2">
        <Typography variant="large-title" gradient wrap="balance">
          نسل جدید پردازش زیرنویس پرپیکس
        </Typography>
        <TypographyLead>
          ترکیب تایپوگرافی دقیق فارسی، رنگ‌های معنایی و{" "}
          <TypographyMark>هایلایت‌های خوانا</TypographyMark> برای تجربه بومی
          در موبایل و دسکتاپ.
        </TypographyLead>
      </div>

      <TypographyBlockquote>
        طراحی خوب زمانی دیده می‌شود که محتوا بدون شلوغی اضافی، واضح‌ترین مسیر
        خواندن را به کاربر نشان دهد.
      </TypographyBlockquote>

      <div className="grid grid-cols-1 gap-block sm:grid-cols-2">
        <TypographyList variant="unordered">
          <li>پشتیبانی کامل از جهت RTL و LTR</li>
          <li>ارقام هم‌عرض برای جداول و تایمرها</li>
          <li>سازگار با حالت کنتراست بالا</li>
        </TypographyList>

        <TypographyList variant="ordered">
          <li>انتخاب فایل ویدیویی</li>
          <li>تولید خودکار زیرنویس</li>
          <li>خروجی نهایی با فونت وزیرمتن</li>
        </TypographyList>
      </div>

      <div className="flex flex-wrap items-center gap-group">
        <Typography variant="subhead" tone="muted">
          میانبر ذخیره سریع:
        </Typography>
        <TypographyKbd>⌘S</TypographyKbd>
        <TypographyCode
          copyable
          copyLabel="کپی دستور"
          copiedLabel="کپی شد"
        >
          pnpm --filter @perpix/ui test
        </TypographyCode>
      </div>
    </article>
  ),
};

export const TruncationNumericAndDecoration: Story = {
  render: () => (
    <div className="flex flex-col gap-block rounded-card bg-card p-inset shadow-raised">
      <div className="max-w-xs">
        <Typography variant="subhead" truncate>
          این یک متن طولانی برای تست کوتاه‌سازی تک‌خطی با سه‌نقطه در عرض محدود است
        </Typography>
      </div>
      <div className="max-w-sm">
        <Typography variant="body" lineClamp={2} tone="muted">
          این پاراگراف نمونه برای بررسی محدودیت دوخطی متن در کارت‌های موبایل و
          پیش‌نمایش توضیحات پروژه استفاده می‌شود تا از سرریز ناخواسته جلوگیری شود.
        </Typography>
      </div>
      <div className="flex flex-wrap items-center gap-block">
        <Typography variant="title-3" numeric>
          ۱۲,۴۸۰,۰۰۰ تومان — ۰۱:۴۲:۰۸
        </Typography>
        <Typography variant="body" decoration="line-through" tone="muted">
          قیمت قبلی
        </Typography>
        <Typography variant="body" decoration="underline" tone="primary">
          مشاهده جزئیات
        </Typography>
      </div>
    </div>
  ),
};
