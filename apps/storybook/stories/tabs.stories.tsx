import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CheckIcon,
  DownloadSimpleIcon,
  FilmSlateIcon,
  FolderSimpleIcon,
  SparkleIcon,
} from "@phosphor-icons/react";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { GlassSurface } from "@perpix/ui/components/glass-surface";
import { Slider } from "@perpix/ui/components/slider";
import { Switch } from "@perpix/ui/components/switch";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@perpix/ui/components/tabs";

const meta = {
  title: "Components/Tabs",
  component: TabsList,
  args: {
    variant: "glass",
    indicator: true,
    scrollable: false,
    showArrows: true,
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["glass", "subtle"],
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
        indicator={args.indicator}
        scrollable={args.scrollable}
        showArrows={args.showArrows}
        className={args.scrollable ? "w-full" : "grid w-full grid-cols-3"}
      >
        <TabsTrigger value="captions">زیرنویس</TabsTrigger>
        <TabsTrigger value="audio">تنظیمات صدا</TabsTrigger>
        <TabsTrigger value="export">خروجی</TabsTrigger>
        {args.scrollable ? (
          <>
            <TabsTrigger value="color">فیلتر و رنگ</TabsTrigger>
            <TabsTrigger value="translate">ترجمه هوشمند</TabsTrigger>
            <TabsTrigger value="effects">افکت‌های تصویری</TabsTrigger>
          </>
        ) : null}
      </TabsList>

      <TabsContent value="captions">
        <GlassSurface className="rounded-card p-inset text-body">
          تنظیمات زیرنویس هوشمند و زمان‌بندی خودکار کلمات.
        </GlassSurface>
      </TabsContent>
      <TabsContent value="audio">
        <GlassSurface className="rounded-card p-inset text-body">
          کاهش نویز محیطی و تقویت شفافیت گفتار.
        </GlassSurface>
      </TabsContent>
      <TabsContent value="export">
        <GlassSurface className="rounded-card p-inset text-body">
          خروجی نهایی ویدیو با کیفیت ۱۰۸۰p یا ۴K.
        </GlassSurface>
      </TabsContent>
      <TabsContent value="color">
        <GlassSurface className="rounded-card p-inset text-body">
          تنظیم کنتراست، روشنایی و LUT سینمایی.
        </GlassSurface>
      </TabsContent>
      <TabsContent value="translate">
        <GlassSurface className="rounded-card p-inset text-body">
          ترجمه دوزبانه هم‌زمان با لحن طبیعی.
        </GlassSurface>
      </TabsContent>
      <TabsContent value="effects">
        <GlassSurface className="rounded-card p-inset text-body">
          افکت‌های حرکتی و انیمیشن ورود متن.
        </GlassSurface>
      </TabsContent>
    </Tabs>
  ),
};

function StudioTabsDemo() {
  const [resolution, setResolution] = useState<"4k" | "1080p" | "720p">("4k");

  return (
    <GlassSurface className="w-full space-y-4 rounded-overlay p-inset-lg shadow-overlay">
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-full glass text-primary shadow-raised">
            <FilmSlateIcon aria-hidden="true" className="size-4.5" />
          </div>
          <div>
            <h3 className="text-headline font-semibold text-foreground">
              استودیو تولید و ویرایش
            </h3>
            <p className="text-footnote text-muted-foreground">
              پیکربندی هوشمند هوش مصنوعی
            </p>
          </div>
        </div>
        <Badge variant="brand" shape="pill" size="sm">
          <SparkleIcon
            aria-hidden="true"
            className="me-1 size-3"
            weight="fill"
          />
          نسخه ۲.۰
        </Badge>
      </div>

      <Tabs defaultValue="captions" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="captions">زیرنویس</TabsTrigger>
          <TabsTrigger value="audio">تنظیمات صدا</TabsTrigger>
          <TabsTrigger value="export">خروجی</TabsTrigger>
        </TabsList>

        <TabsContent value="captions" className="min-h-60 space-y-4 pt-1">
          <div className="relative overflow-hidden rounded-control border border-glass-edge-light bg-night p-inset text-center shadow-raised">
            <p className="text-headline font-semibold tracking-wide text-night-foreground">
              «ساخت و تدوین خودکار ویدیو با پرپیکس»
            </p>
            <span className="mt-2 inline-flex items-center gap-1 text-caption text-success">
              <CheckIcon aria-hidden="true" className="size-3" /> تایم‌لاین
              کلمه به کلمه همگام شد
            </span>
          </div>

          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between text-body">
              <span className="font-medium text-foreground">
                اندازه قلم زیرنویس
              </span>
              <span
                dir="ltr"
                className="font-mono text-footnote text-muted-foreground"
              >
                24px
              </span>
            </div>
            <Slider
              aria-label="اندازه قلم زیرنویس"
              defaultValue={[24]}
              min={14}
              max={42}
              step={1}
            />
            <div className="flex items-center justify-between pt-1">
              <div className="space-y-0.5">
                <span className="block text-body font-medium text-foreground">
                  انیمیشن کلمات
                </span>
                <span className="block text-footnote text-muted-foreground">
                  هایلایت رنگی هنگام تلفظ
                </span>
              </div>
              <Switch aria-label="انیمیشن کلمات" defaultChecked />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="audio" className="min-h-60 space-y-4 pt-1">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="block text-body font-medium text-foreground">
                  حذف نویز محیطی
                </span>
                <span className="block text-footnote text-muted-foreground">
                  فیلتر هوشمند صداهای اضافه پس‌زمینه
                </span>
              </div>
              <Switch aria-label="حذف نویز محیطی" defaultChecked />
            </div>
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-body">
                <span className="font-medium text-foreground">
                  تقویت وضوح گفتار
                </span>
                <span
                  dir="ltr"
                  className="font-mono text-footnote text-muted-foreground"
                >
                  +6 dB
                </span>
              </div>
              <Slider
                aria-label="تقویت وضوح گفتار"
                defaultValue={[60]}
                min={0}
                max={100}
              />
            </div>
            <div className="flex items-center justify-between rounded-control border border-border/50 bg-muted/40 p-3">
              <span className="text-footnote text-muted-foreground">
                استاندارد خروجی صوتی:
              </span>
              <Badge variant="subtle" shape="pill" size="sm">
                استریو ۴۸kHz / 24-bit
              </Badge>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="export" className="min-h-60 space-y-4 pt-1">
          <div className="space-y-3.5">
            <div className="space-y-1.5">
              <span className="block text-body font-medium text-foreground">
                کیفیت و رزولوشن ویدیو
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
              <span>کدک و بیت‌ریت:</span>
              <span dir="ltr" className="font-mono text-foreground">
                H.264 / 28 Mbps
              </span>
            </div>
            <Button variant="tinted" className="mt-2 w-full">
              <DownloadSimpleIcon aria-hidden="true" className="size-4" />
              شروع رندر و دریافت ویدیو
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </GlassSurface>
  );
}

export const Default: Story = {
  render: () => <StudioTabsDemo />,
};

export const WithSlidingIndicator: Story = {
  name: "با نشانگر متحرک (With Sliding Indicator)",
  render: () => (
    <GlassSurface className="w-full space-y-4 rounded-overlay p-inset-lg shadow-overlay">
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-full glass text-primary shadow-raised">
            <FolderSimpleIcon aria-hidden="true" className="size-4.5" />
          </div>
          <div>
            <h3 className="text-headline font-semibold text-foreground">
              مدیریت پروژه‌های ویدیویی
            </h3>
            <p className="text-footnote text-muted-foreground">
              دسته‌بندی و وضعیت رندرها
            </p>
          </div>
        </div>
        <Badge variant="glass" shape="pill" size="sm">
          ۱۲ پروژه
        </Badge>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">همه پروژه‌ها</TabsTrigger>
          <TabsTrigger value="processing">در حال پردازش</TabsTrigger>
          <TabsTrigger value="completed">تکمیل شده</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="min-h-36 space-y-3 pt-2">
          <div className="flex items-center justify-between rounded-control border border-border/50 bg-card/40 p-3.5 shadow-raised">
            <div className="space-y-1">
              <span className="block text-body font-semibold text-foreground">
                پروژه تبلیغاتی نوروز ۱۴۰۵
              </span>
              <span className="block text-footnote text-muted-foreground">
                زیرنویس دوزبانه فارسی / انگلیسی
              </span>
            </div>
            <Badge variant="brand" shape="pill" size="sm">
              آماده دانلود
            </Badge>
          </div>
          <div className="flex items-center justify-between rounded-control border border-border/50 bg-card/40 p-3.5 shadow-raised">
            <div className="space-y-1">
              <span className="block text-body font-semibold text-foreground">
                پادکست گفت‌وگو قسمت ۱۲
              </span>
              <span className="block text-footnote text-muted-foreground">
                حذف اکو و افزایش داینامیک صدا
              </span>
            </div>
            <Badge variant="tinted" shape="pill" size="sm">
              در حال رندر
            </Badge>
          </div>
        </TabsContent>
        <TabsContent value="processing" className="min-h-36 space-y-3 pt-2">
          <div className="flex items-center justify-between rounded-control border border-border/50 bg-card/40 p-3.5 shadow-raised">
            <div className="space-y-1">
              <span className="block text-body font-semibold text-foreground">
                پادکست گفت‌وگو قسمت ۱۲
              </span>
              <span className="block text-footnote text-muted-foreground">
                رندرینگ ۵۸٪ تکمیل شده است...
              </span>
            </div>
            <Badge variant="tinted" shape="pill" size="sm">
              ۵۸٪
            </Badge>
          </div>
        </TabsContent>
        <TabsContent value="completed" className="min-h-36 space-y-3 pt-2">
          <div className="flex items-center justify-between rounded-control border border-border/50 bg-card/40 p-3.5 shadow-raised">
            <div className="space-y-1">
              <span className="block text-body font-semibold text-foreground">
                پروژه تبلیغاتی نوروز ۱۴۰۵
              </span>
              <span className="block text-footnote text-muted-foreground">
                مدت زمان: ۰۱:۴۵ · حجم: ۱۲۰ مگابایت
              </span>
            </div>
            <Button variant="subtle" size="sm">
              <DownloadSimpleIcon aria-hidden="true" className="size-3.5" />
              دانلود
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </GlassSurface>
  ),
};

export const ScrollableOverflow: Story = {
  name: "تب‌های اسکرول‌خور (Drag-to-Scroll & Liquid Glass Fade)",
  render: () => (
    <GlassSurface className="w-full max-w-sm space-y-4 rounded-overlay p-inset shadow-overlay">
      <div>
        <h3 className="text-headline font-semibold text-foreground">
          فیلتر ابزارهای استودیو (عرض ۳۹۰px)
        </h3>
        <p className="text-footnote text-muted-foreground">
          قابلیت کشیدن با ماوس، محو شدن نرم لبه‌ها در RTL/LTR، و دکمه‌های ناوبری
          شناور در دسکتاپ.
        </p>
      </div>

      <Tabs defaultValue="captions" className="w-full">
        <TabsList scrollable className="w-full">
          <TabsTrigger value="all">همه</TabsTrigger>
          <TabsTrigger value="captions">زیرنویس خودکار</TabsTrigger>
          <TabsTrigger value="audio">تنظیمات صدا</TabsTrigger>
          <TabsTrigger value="color">فیلتر و رنگ</TabsTrigger>
          <TabsTrigger value="translate">ترجمه هوشمند</TabsTrigger>
          <TabsTrigger value="tiktok">انیمیشن تیک‌تاک</TabsTrigger>
          <TabsTrigger value="effects">افکت‌های تصویری</TabsTrigger>
          <TabsTrigger value="export">خروجی نهایی</TabsTrigger>
        </TabsList>

        <TabsContent value="captions" className="pt-2">
          <div className="rounded-control border border-border/50 bg-card/40 p-3 text-body">
            پیکربندی هوش مصنوعی برای تولید زیرنویس کلمه به کلمه.
          </div>
        </TabsContent>
        <TabsContent value="translate" className="pt-2">
          <div className="rounded-control border border-border/50 bg-card/40 p-3 text-body">
            ترجمه همزمان به انگلیسی، عربی و ترکی استانبولی.
          </div>
        </TabsContent>
      </Tabs>
    </GlassSurface>
  ),
};

export const DisabledAndSubtle: Story = {
  name: "حالت غیرفعال و بدون نشانگر (Disabled & Subtle)",
  render: () => (
    <div className="flex w-full flex-col gap-section">
      <Tabs defaultValue="active" className="w-full">
        <TabsList variant="subtle" indicator={false} className="grid w-full grid-cols-3">
          <TabsTrigger value="active">فعال</TabsTrigger>
          <TabsTrigger value="beta">آزمایشی</TabsTrigger>
          <TabsTrigger value="locked" disabled>
            غیرفعال
          </TabsTrigger>
        </TabsList>
        <TabsContent value="active">
          <GlassSurface className="rounded-card p-inset text-body">
            حالت `subtle` بدون indicator، با تب سوم غیرفعال (`disabled`).
          </GlassSurface>
        </TabsContent>
        <TabsContent value="beta">
          <GlassSurface className="rounded-card p-inset text-body">
            قابلیت‌های آزمایشی نسخه جدید.
          </GlassSurface>
        </TabsContent>
      </Tabs>
    </div>
  ),
};
