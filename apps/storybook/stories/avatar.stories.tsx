import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@perpix/ui/components/avatar";
import { m } from "../i18n";

const meta = {
  title: "Components/Avatar",
  component: Avatar,
  args: {
    variant: "default",
    size: "default",
    name: m["common.sampleUserName"](),
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "glass"],
    },
    size: {
      control: "select",
      options: ["xs", "sm", "default", "lg", "xl"],
    },
    status: {
      control: "select",
      options: [undefined, "online", "busy", "away", "offline"],
    },
    name: {
      control: "text",
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-8 p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Avatar>;
export default meta;

type Story = StoryObj<typeof meta>;

const sampleImage =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80";

export const Playground: Story = {};

export const Default: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar>
        <AvatarImage src={sampleImage} alt={m["avatar.profileAlt"]()} />
        <AvatarFallback aria-hidden="true">
          {m["avatar.sampleInitials"]()}
        </AvatarFallback>
      </Avatar>

      <Avatar name={m["avatar.secondUserName"]()} />

      <Avatar variant="glass" name="PerPix Studio">
        <AvatarFallback className="bg-primary font-semibold text-primary-foreground">
          P
        </AvatarFallback>
      </Avatar>
    </div>
  ),
};

export const AllSizes: Story = {
  name: m["common.allSizes"](),
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar size="xs">
        <AvatarImage src={sampleImage} alt={m["avatar.extraSmall"]()} />
        <AvatarFallback aria-hidden="true">XS</AvatarFallback>
      </Avatar>
      <Avatar size="sm">
        <AvatarImage src={sampleImage} alt={m["avatar.small"]()} />
        <AvatarFallback aria-hidden="true">SM</AvatarFallback>
      </Avatar>
      <Avatar size="default">
        <AvatarImage src={sampleImage} alt={m["avatar.medium"]()} />
        <AvatarFallback aria-hidden="true">MD</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarImage src={sampleImage} alt={m["avatar.large"]()} />
        <AvatarFallback aria-hidden="true">LG</AvatarFallback>
      </Avatar>
      <Avatar size="xl">
        <AvatarImage src={sampleImage} alt={m["avatar.extraLarge"]()} />
        <AvatarFallback aria-hidden="true">XL</AvatarFallback>
      </Avatar>
    </div>
  ),
};

export const StatusIndicators: Story = {
  name: m["avatar.statusIndicators"](),
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <div className="flex flex-col items-center gap-1.5">
        <Avatar
          status="online"
          statusLabel={m["avatar.online"]()}
          name={m["avatar.saraName"]()}
          size="lg"
        >
          <AvatarImage src={sampleImage} alt={m["avatar.saraOnline"]()} />
          <AvatarFallback aria-hidden="true">
            {m["avatar.saraInitial"]()}
          </AvatarFallback>
        </Avatar>
        <span className="text-caption font-medium text-success">
          {m["avatar.online"]()}
        </span>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <Avatar
          status="busy"
          statusLabel={m["avatar.busy"]()}
          name={m["avatar.amirName"]()}
          size="lg"
        />
        <span className="text-caption font-medium text-destructive">
          {m["avatar.busy"]()}
        </span>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <Avatar
          status="away"
          statusLabel={m["avatar.away"]()}
          name={m["avatar.negarName"]()}
          size="lg"
        />
        <span className="text-caption font-medium text-warning">
          {m["avatar.away"]()}
        </span>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <Avatar
          status="offline"
          statusLabel={m["avatar.offline"]()}
          name={m["avatar.kianName"]()}
          size="lg"
        />
        <span className="text-caption font-medium text-muted-foreground">
          {m["avatar.offline"]()}
        </span>
      </div>
    </div>
  ),
};

export const AvatarGroupDemo: Story = {
  name: m["avatar.avatarGroup"](),
  render: () => (
    <div className="flex flex-col items-center gap-3">
      <span className="text-caption font-medium text-muted-foreground">
        {m["avatar.activeEditors"]()}
      </span>
      <AvatarGroup>
        <Avatar size="default">
          <AvatarImage
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
            alt={m["common.sampleUserName"]()}
          />
          <AvatarFallback aria-hidden="true">
            {m["avatar.sampleInitials"]()}
          </AvatarFallback>
        </Avatar>
        <Avatar size="default">
          <AvatarImage
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
            alt={m["avatar.aliKarimi"]()}
          />
          <AvatarFallback aria-hidden="true">
            {m["avatar.aliInitials"]()}
          </AvatarFallback>
        </Avatar>
        <Avatar size="default">
          <AvatarImage
            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80"
            alt={m["avatar.maryamRezaei"]()}
          />
          <AvatarFallback aria-hidden="true">
            {m["avatar.maryamInitials"]()}
          </AvatarFallback>
        </Avatar>
        <Avatar size="default" aria-label={m["avatar.moreMembers"]()}>
          <AvatarFallback className="text-caption tabular-nums">
            {m["avatar.moreCount"]()}
          </AvatarFallback>
        </Avatar>
      </AvatarGroup>
    </div>
  ),
};

export const AutoInitials: Story = {
  name: m["avatar.autoInitials"](),
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <div className="flex flex-col items-center gap-1">
        <Avatar name={m["avatar.aliAhmadi"]()} size="lg" />
        <span className="text-caption text-muted-foreground">
          {m["avatar.aliAhmadi"]()}
        </span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <Avatar name={m["common.sampleUserName"]()} size="lg" />
        <span className="text-caption text-muted-foreground">
          {m["common.sampleUserName"]()}
        </span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <Avatar name="John Doe" size="lg" />
        <span className="text-caption text-muted-foreground">John Doe</span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <Avatar name="PerPix AI" variant="glass" size="lg" />
        <span className="text-caption text-muted-foreground">PerPix AI</span>
      </div>
    </div>
  ),
};
