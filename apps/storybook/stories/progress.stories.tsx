import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArrowClockwiseIcon,
  CheckCircleIcon,
  PlayIcon,
  SparkleIcon,
} from "@phosphor-icons/react";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@perpix/ui/components/progress";
import { m } from "../i18n";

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
    <Card variant="glass" className="w-full rounded-card p-inset-lg">
      <Progress
        variant={args.variant}
        size={args.size}
        shape={args.shape}
        value={args.value}
      >
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.projectProcessing"]()}</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </Card>
  ),
};

export const Default: Story = {
  render: () => (
    <Card variant="glass" className="w-full space-y-4 rounded-card p-inset-lg">
      <Progress value={65}>
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.brandDefault"]()}</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={20}>
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.gettingStarted"]()}</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={100} variant="success">
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.completedSuccessfully"]()}</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </Card>
  ),
};

export const WithLabels: Story = {
  name: m["progress.withLabelsStory"](),
  render: () => (
    <Card variant="glass" className="w-full space-y-5 rounded-card p-inset-lg">
      <Progress value={72} variant="tinted">
        <div className="flex items-center justify-between">
          <ProgressLabel className="flex items-center gap-1.5">
            <SparkleIcon
              aria-hidden="true"
              className="size-4 animate-pulse text-primary motion-reduce:animate-none"
            />
            {m["common.aiSubtitleGeneration"]()}
          </ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={45} variant="brand">
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.renderingFrames"]()}</ProgressLabel>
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
            {m["progress.cloudSaving"]()}
          </ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack size="sm">
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </Card>
  ),
};

export const Indeterminate: Story = {
  name: m["progress.indeterminateStory"](),
  render: () => (
    <Card variant="glass" className="w-full space-y-5 rounded-card p-inset-lg">
      <Progress value={null} variant="brand">
        <div className="flex items-center justify-between">
          <ProgressLabel className="flex items-center gap-1.5">
            <SparkleIcon
              aria-hidden="true"
              className="size-4 animate-pulse text-accent-violet motion-reduce:animate-none"
            />
            {m["progress.connectingGpuCluster"]()}
          </ProgressLabel>
          <span className="text-caption text-muted-foreground">
            {m["progress.waiting"]()}
          </span>
        </div>
        <ProgressTrack size="default">
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={null} variant="tinted">
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.validatingVideo"]()}</ProgressLabel>
          <span className="text-caption text-muted-foreground">
            {m["progress.continuous"]()}
          </span>
        </div>
        <ProgressTrack size="sm">
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </Card>
  ),
};

export const AllVariants: Story = {
  name: m["common.allVariants"](),
  render: () => (
    <Card variant="glass" className="w-full space-y-4 rounded-card p-inset-lg">
      <Progress value={80} variant="brand">
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.variantBrand"]()}</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={65} variant="tinted">
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.variantTinted"]()}</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={100} variant="success">
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.variantSuccess"]()}</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={85} variant="warning">
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.variantWarning"]()}</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={95} variant="destructive">
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.variantDestructive"]()}</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={55} variant="accent">
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.variantAccent"]()}</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={40} variant="glass">
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.variantGlass"]()}</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </Card>
  ),
};

export const AllSizes: Story = {
  name: m["common.allSizes"](),
  render: () => (
    <Card variant="glass" className="w-full space-y-4 rounded-card p-inset-lg">
      <Progress value={60} size="xs" variant="tinted">
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.sizeXs"]()}</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={60} size="sm" variant="brand">
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.sizeSm"]()}</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={60} size="default" variant="tinted">
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.sizeDefault"]()}</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <Progress value={60} size="lg" variant="brand">
        <div className="flex items-center justify-between">
          <ProgressLabel>{m["progress.sizeLg"]()}</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </Card>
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
    <Card variant="glass" className="w-full space-y-5 rounded-card p-inset-lg">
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
              ? m["progress.processingDone"]()
              : m["progress.simulatingUpload"]()}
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
          {m["common.startProcessing"]()}
        </Button>
        <Button variant="outline" size="sm" onClick={handleReset}>
          <ArrowClockwiseIcon aria-hidden="true" className="size-4" />
          {m["progress.reset"]()}
        </Button>
      </div>
    </Card>
  );
}

export const InteractiveSimulation: Story = {
  name: m["progress.interactiveSimulationStory"](),
  render: () => <SimulationDemo />,
};
