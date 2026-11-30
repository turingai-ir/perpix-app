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
import { m } from "../i18n";

const MONTHLY_LABELS = [
  m["chart.farvardin"](),
  m["chart.ordibehesht"](),
  m["chart.khordad"](),
  m["chart.tir"](),
  m["chart.mordad"](),
  m["chart.shahrivar"](),
];

const BAR_DATA = {
  labels: MONTHLY_LABELS,
  datasets: [
    {
      label: m["chart.imageProcessing"](),
      data: [420, 580, 510, 740, 690, 860],
      borderRadius: 8,
    },
    {
      label: m["chart.videoTranslation"](),
      data: [260, 340, 410, 490, 530, 620],
      borderRadius: 8,
    },
  ],
};

const LINE_DATA = {
  labels: MONTHLY_LABELS,
  datasets: [
    {
      label: m["chart.activeUsers"](),
      data: [1240, 1520, 1480, 1890, 2140, 2490],
      fill: true,
      tension: 0.35,
    },
    {
      label: m["chart.requestCount"](),
      data: [980, 1180, 1310, 1450, 1760, 1980],
      fill: true,
      tension: 0.35,
    },
  ],
};

const DOUGHNUT_DATA = {
  labels: [
    m["common.autoSubtitles"](),
    m["common.qualityEnhancement"](),
    m["chart.backgroundRemoval"](),
    m["common.smartDubbing"](),
  ],
  datasets: [
    {
      label: m["chart.serviceShare"](),
      data: [42, 28, 18, 12],
    },
  ],
};

const RADAR_DATA = {
  labels: [
    m["chart.speed"](),
    m["chart.accuracy"](),
    m["chart.outputQuality"](),
    m["chart.stability"](),
    m["chart.userSatisfaction"](),
  ],
  datasets: [
    {
      label: m["chart.newVersion"](),
      data: [92, 88, 95, 90, 94],
    },
    {
      label: m["chart.previousVersion"](),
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
            <ChartTitle>{m["chart.monthlyStatsTitle"]()}</ChartTitle>
            <ChartDescription>
              {m["chart.monthlyStatsDescription"]()}
            </ChartDescription>
          </div>
          <ChartToolbar>
            <Button
              type="button"
              size="xs"
              variant={range === "3m" ? "tinted" : "subtle"}
              onClick={() => setRange("3m")}
            >
              {m["chart.threeMonths"]()}
            </Button>
            <Button
              type="button"
              size="xs"
              variant={range === "6m" ? "tinted" : "subtle"}
              onClick={() => setRange("6m")}
            >
              {m["chart.sixMonths"]()}
            </Button>
          </ChartToolbar>
        </ChartHeader>

        <ChartCanvas
          type="bar"
          data={activeData}
          ariaLabel={m["chart.monthlyBarAriaLabel"]()}
          options={{ plugins: { legend: { display: false } } }}
        />

        <div className="flex flex-wrap items-center justify-between gap-group">
          <ChartLegend />
          <ChartFooter>{m["chart.autoRefreshNote"]()}</ChartFooter>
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
          <ChartTitle>{m["chart.userGrowthTitle"]()}</ChartTitle>
          <ChartDescription>{m["chart.legendToggleHint"]()}</ChartDescription>
        </div>
      </ChartHeader>
      <ChartCanvas
        type="line"
        data={LINE_DATA}
        ariaLabel={m["chart.userGrowthAriaLabel"]()}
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
          <ChartTitle>{m["chart.donutTitle"]()}</ChartTitle>
        </ChartHeader>
        <ChartCanvas
          type="doughnut"
          size="sm"
          data={DOUGHNUT_DATA}
          ariaLabel={m["chart.donutAriaLabel"]()}
          options={{ cutout: "66%" }}
        />
      </Chart>

      <Chart>
        <ChartHeader>
          <ChartTitle>{m["chart.pieTitle"]()}</ChartTitle>
        </ChartHeader>
        <ChartCanvas
          type="pie"
          size="sm"
          data={DOUGHNUT_DATA}
          ariaLabel={m["chart.pieAriaLabel"]()}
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
          <ChartTitle>{m["chart.floatingGlassTitle"]()}</ChartTitle>
          <ChartDescription>
            {m["chart.floatingGlassDescription"]()}
          </ChartDescription>
        </div>
      </ChartHeader>
      <ChartCanvas
        type="line"
        size="sm"
        data={LINE_DATA}
        ariaLabel={m["chart.glassLineAriaLabel"]()}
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
          <ChartTitle>{m["common.loading"]()}</ChartTitle>
        </ChartHeader>
        <ChartCanvas
          type="bar"
          size="sm"
          loading
          data={BAR_DATA}
          ariaLabel={m["chart.loadingAriaLabel"]()}
        />
      </Chart>

      <Chart>
        <ChartHeader>
          <ChartTitle>{m["chart.fetchErrorTitle"]()}</ChartTitle>
        </ChartHeader>
        <ChartCanvas
          type="bar"
          size="sm"
          error
          errorText={m["chart.fetchErrorText"]()}
          retryLabel={m["chart.retry"]()}
          onRetry={() => {}}
          data={BAR_DATA}
          ariaLabel={m["chart.errorAriaLabel"]()}
        />
      </Chart>

      <Chart>
        <ChartHeader>
          <ChartTitle>{m["chart.noDataTitle"]()}</ChartTitle>
        </ChartHeader>
        <ChartCanvas
          type="bar"
          size="sm"
          data={{ labels: [], datasets: [] }}
          emptyState={
            <p className="text-footnote">{m["chart.noDataText"]()}</p>
          }
          ariaLabel={m["chart.emptyAriaLabel"]()}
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
          <ChartTitle>{m["chart.modelQualityTitle"]()}</ChartTitle>
          <ChartDescription>
            {m["chart.nonInteractiveDescription"]()}
          </ChartDescription>
        </div>
      </ChartHeader>
      <ChartCanvas
        type="radar"
        interactive={false}
        data={RADAR_DATA}
        ariaLabel={m["chart.radarAriaLabel"]()}
      />
    </Chart>
  ),
};
