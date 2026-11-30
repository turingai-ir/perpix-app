import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@perpix/ui/components/button";
import {
  Chart,
  ChartCanvas,
  ChartDescription,
  ChartFooter,
  ChartHeader,
  ChartLegend,
  ChartTitle,
  ChartToolbar,
} from "@perpix/ui/components/chart";

const MONTHLY_LABELS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
];

const BAR_DATA = {
  labels: MONTHLY_LABELS,
  datasets: [
    {
      label: "پردازش تصویر",
      data: [420, 580, 510, 740, 690, 860],
      borderRadius: 8,
    },
    {
      label: "ترجمه ویدیو",
      data: [260, 340, 410, 490, 530, 620],
      borderRadius: 8,
    },
  ],
};

const LINE_DATA = {
  labels: MONTHLY_LABELS,
  datasets: [
    {
      label: "کاربران فعال",
      data: [1240, 1520, 1480, 1890, 2140, 2490],
      fill: true,
      tension: 0.35,
    },
    {
      label: "تعداد درخواست‌ها",
      data: [980, 1180, 1310, 1450, 1760, 1980],
      fill: true,
      tension: 0.35,
    },
  ],
};

const DOUGHNUT_DATA = {
  labels: ["زیرنویس خودکار", "افزایش کیفیت", "حذف پس‌زمینه", "دوبله هوشمند"],
  datasets: [
    {
      label: "سهم سرویس‌ها",
      data: [42, 28, 18, 12],
    },
  ],
};

const RADAR_DATA = {
  labels: ["سرعت", "دقت", "کیفیت خروجی", "پایداری", "رضایت کاربر"],
  datasets: [
    {
      label: "نسخه جدید",
      data: [92, 88, 95, 90, 94],
    },
    {
      label: "نسخه قبلی",
      data: [76, 79, 82, 85, 78],
    },
  ],
};

const meta = {
  title: "Components/Chart",
  component: Chart,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <div className="w-full max-w-3xl">
          <Story />
        </div>
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "plain", "glass"],
    },
    padding: {
      control: "select",
      options: ["none", "sm", "default", "lg"],
    },
  },
  args: {
    variant: "default",
    padding: "default",
  },
} satisfies Meta<typeof Chart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function PlaygroundRender(args) {
    const [range, setRange] = useState<"6m" | "3m">("6m");
    const activeData =
      range === "3m"
        ? {
            labels: MONTHLY_LABELS.slice(3),
            datasets: BAR_DATA.datasets.map((ds) => ({
              ...ds,
              data: ds.data.slice(3),
            })),
          }
        : BAR_DATA;

    return (
      <Chart {...args}>
        <ChartHeader>
          <div className="flex flex-col gap-1">
            <ChartTitle>آمار پردازش ماهانه</ChartTitle>
            <ChartDescription>
              مقایسه پردازش تصویر و ترجمه ویدیو در بازه انتخابی
            </ChartDescription>
          </div>
          <ChartToolbar>
            <Button
              type="button"
              size="xs"
              variant={range === "3m" ? "tinted" : "subtle"}
              onClick={() => setRange("3m")}
            >
              ۳ ماهه
            </Button>
            <Button
              type="button"
              size="xs"
              variant={range === "6m" ? "tinted" : "subtle"}
              onClick={() => setRange("6m")}
            >
              ۶ ماهه
            </Button>
          </ChartToolbar>
        </ChartHeader>

        <ChartCanvas
          type="bar"
          data={activeData}
          ariaLabel="نمودار میله‌ای آمار پردازش ماهانه"
          options={{ plugins: { legend: { display: false } } }}
        />

        <div className="flex flex-wrap items-center justify-between gap-group">
          <ChartLegend />
          <ChartFooter>به‌روزرسانی خودکار هر ۱۵ دقیقه</ChartFooter>
        </div>
      </Chart>
    );
  },
};

export const LineAndArea: Story = {
  render: () => (
    <Chart>
      <ChartHeader>
        <div className="flex flex-col gap-1">
          <ChartTitle>روند رشد کاربران فعال</ChartTitle>
          <ChartDescription>
            با کلیک روی هر مورد در راهنما می‌توانید سری را مخفی یا ظاهر کنید
          </ChartDescription>
        </div>
      </ChartHeader>
      <ChartCanvas
        type="line"
        data={LINE_DATA}
        ariaLabel="نمودار خطی روند رشد کاربران فعال"
        options={{ plugins: { legend: { display: false } } }}
      />
      <ChartLegend />
    </Chart>
  ),
};

export const DoughnutAndPie: Story = {
  render: () => (
    <div className="grid grid-cols-1 gap-block md:grid-cols-2">
      <Chart>
        <ChartHeader>
          <ChartTitle>سهم سرویس‌ها (حلقوی)</ChartTitle>
        </ChartHeader>
        <ChartCanvas
          type="doughnut"
          size="sm"
          data={DOUGHNUT_DATA}
          ariaLabel="نمودار حلقوی سهم سرویس‌ها"
          options={{ cutout: "66%" }}
        />
      </Chart>

      <Chart>
        <ChartHeader>
          <ChartTitle>سهم سرویس‌ها (دایره‌ای)</ChartTitle>
        </ChartHeader>
        <ChartCanvas
          type="pie"
          size="sm"
          data={DOUGHNUT_DATA}
          ariaLabel="نمودار دایره‌ای سهم سرویس‌ها"
        />
      </Chart>
    </div>
  ),
};

export const GlassSurfaceChart: Story = {
  render: () => (
    <Chart variant="glass">
      <ChartHeader>
        <div className="flex flex-col gap-1">
          <ChartTitle>ویجت شیشه‌ای شناور</ChartTitle>
          <ChartDescription>
            مناسب پنل‌های شناور روی پس‌زمینه رنگی یا تصویر
          </ChartDescription>
        </div>
      </ChartHeader>
      <ChartCanvas
        type="line"
        size="sm"
        data={LINE_DATA}
        ariaLabel="نمودار خطی روی سطح شیشه‌ای"
        options={{ plugins: { legend: { display: false } } }}
      />
      <ChartLegend />
    </Chart>
  ),
};

export const LoadingErrorAndEmptyStates: Story = {
  render: () => (
    <div className="grid grid-cols-1 gap-block md:grid-cols-3">
      <Chart>
        <ChartHeader>
          <ChartTitle>در حال بارگذاری</ChartTitle>
        </ChartHeader>
        <ChartCanvas
          type="bar"
          size="sm"
          loading
          data={BAR_DATA}
          ariaLabel="نمودار در حال بارگذاری"
        />
      </Chart>

      <Chart>
        <ChartHeader>
          <ChartTitle>خطا در دریافت</ChartTitle>
        </ChartHeader>
        <ChartCanvas
          type="bar"
          size="sm"
          error
          errorText="دریافت اطلاعات نمودار ناموفق بود."
          retryLabel="تلاش مجدد"
          onRetry={() => {}}
          data={BAR_DATA}
          ariaLabel="خطای نمودار"
        />
      </Chart>

      <Chart>
        <ChartHeader>
          <ChartTitle>بدون داده</ChartTitle>
        </ChartHeader>
        <ChartCanvas
          type="bar"
          size="sm"
          data={{ labels: [], datasets: [] }}
          emptyState={<p className="text-footnote">داده‌ای برای نمایش وجود ندارد.</p>}
          ariaLabel="نمودار خالی"
        />
      </Chart>
    </div>
  ),
};

export const NonInteractiveRadar: Story = {
  render: () => (
    <Chart>
      <ChartHeader>
        <div className="flex flex-col gap-1">
          <ChartTitle>مقایسه کیفیت مدل‌ها</ChartTitle>
          <ChartDescription>حالت نمایشی غیرتعاملی (interactive=false)</ChartDescription>
        </div>
      </ChartHeader>
      <ChartCanvas
        type="radar"
        interactive={false}
        data={RADAR_DATA}
        ariaLabel="نمودار راداری مقایسه کیفیت مدل‌ها"
      />
    </Chart>
  ),
};
