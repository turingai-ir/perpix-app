import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  BellIcon,
  CircleCheckIcon,
  SparklesIcon,
  CircleAlertIcon,
} from "@animateicons/react/lucide";
import { Avatar } from "@perpix/ui/components/avatar";
import { Badge, BadgeAnchor } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { m } from "../i18n";

const meta = {
  title: "Components/Badge",
  component: Badge,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
  args: {
    children: m["common.new"](),
    variant: "glass",
    shape: "pill",
    size: "default",
    dot: false,
    dotVariant: "default",
    pulse: false,
    ping: false,
    showZero: true,
    overflowCount: 99,
  },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "default",
        "glass",
        "tinted",
        "brand",
        "info",
        "success",
        "warning",
        "destructive",
        "outline",
        "subtle",
        "plan",
      ],
    },
    shape: {
      control: "select",
      options: ["rounded", "pill"],
    },
    size: {
      control: "select",
      options: ["xs", "sm", "default"],
    },
    dot: { control: "boolean" },
    dotVariant: {
      control: "select",
      options: [
        "default",
        "info",
        "success",
        "destructive",
        "warning",
        "brand",
      ],
    },
    pulse: { control: "boolean" },
    ping: { control: "boolean" },
    showZero: { control: "boolean" },
    count: { control: "number" },
    overflowCount: { control: "number" },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllVariants: Story = {
  render: () => (
    <div className="flex max-w-lg flex-wrap items-center justify-center gap-group">
      <Badge variant="default">{m["badge.default"]()}</Badge>
      <Badge variant="brand">
        <SparklesIcon aria-hidden="true" />
        {m["badge.featured"]()}
      </Badge>
      <Badge variant="tinted">{m["common.processing"]()}</Badge>
      <Badge variant="info">{m["common.notice"]()}</Badge>
      <Badge variant="glass">{m["badge.previewVersion"]()}</Badge>
      <Badge variant="success">
        <CircleCheckIcon aria-hidden="true" />
        {m["common.completed"]()}
      </Badge>
      <Badge variant="warning">{m["badge.pendingApproval"]()}</Badge>
      <Badge variant="destructive">
        <CircleAlertIcon aria-hidden="true" />
        {m["common.failed"]()}
      </Badge>
      <Badge variant="outline">{m["badge.draft"]()}</Badge>
      <Badge variant="subtle">{m["common.inactive"]()}</Badge>
    </div>
  ),
};

export const StatusDotsAndLivePing: Story = {
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-group">
      <Badge variant="glass" dot dotVariant="success" ping>
        {m["badge.liveProcessing"]()}
      </Badge>
      <Badge variant="glass" dot dotVariant="brand" pulse>
        {m["badge.generating"]()}
      </Badge>
      <Badge variant="glass" dot dotVariant="info">
        {m["common.ready"]()}
      </Badge>
      <Badge variant="glass" dot dotVariant="warning">
        {m["badge.queued"]()}
      </Badge>
      <Badge variant="glass" dot dotVariant="destructive">
        {m["badge.serverError"]()}
      </Badge>
    </div>
  ),
};

export const CountAndAnchoredBadges: Story = {
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-section">
      <div className="flex items-center gap-group">
        <Badge variant="tinted" count={5} />
        <Badge variant="brand" count={42} />
        <Badge variant="destructive" count={128} overflowCount={99} />
        <Badge variant="glass" count={0} showZero={false} />
      </div>

      <div className="flex items-center gap-block">
        <BadgeAnchor
          badge={<Badge variant="destructive" size="xs" count={4} />}
        >
          <Button
            type="button"
            variant="glass"
            size="icon"
            aria-label={m["badge.notifications"]()}
          >
            <BellIcon aria-hidden="true" />
          </Button>
        </BadgeAnchor>

        <BadgeAnchor
          placement="bottom-end"
          overlap="circular"
          badge={
            <Badge variant="success" size="xs" dot dotVariant="success" ping />
          }
        >
          <Avatar name={m["common.sampleUserName"]()} />
        </BadgeAnchor>
      </div>
    </div>
  ),
};

export const SizesAndShapes: Story = {
  render: () => (
    <div className="flex flex-col items-center gap-block">
      <div className="flex flex-wrap items-center gap-group">
        <Badge shape="pill" size="xs">
          {m["badge.extraSmall"]()}
        </Badge>
        <Badge shape="pill" size="sm">
          {m["badge.small"]()}
        </Badge>
        <Badge shape="pill" size="default">
          {m["badge.standard"]()}
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-group">
        <Badge shape="rounded" size="xs" variant="tinted">
          {m["badge.extraSmall"]()}
        </Badge>
        <Badge shape="rounded" size="sm" variant="tinted">
          {m["badge.small"]()}
        </Badge>
        <Badge shape="rounded" size="default" variant="tinted">
          {m["badge.standard"]()}
        </Badge>
      </div>
    </div>
  ),
};
