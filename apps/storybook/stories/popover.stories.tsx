import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SlidersHorizontalIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@perpix/ui/components/popover";
import { Switch } from "@perpix/ui/components/switch";
import { m } from "../i18n";

const meta = {
  title: "Components/Popover",
  component: PopoverContent,
  args: {
    variant: "glass",
    side: "bottom",
    align: "center",
    sideOffset: 8,
    closeLabel: m["common.close"](),
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["glass", "flat"],
    },
    side: {
      control: "select",
      options: ["top", "bottom", "inline-start", "inline-end"],
    },
    align: {
      control: "inline-radio",
      options: ["start", "center", "end"],
    },
    sideOffset: {
      control: { type: "number", min: 0, max: 24, step: 2 },
    },
    closeLabel: {
      control: "text",
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PopoverContent>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Popover>
      <PopoverTrigger render={<Button variant="glass" />}>
        {m["popover.showAccountInfo"]()}
      </PopoverTrigger>
      <PopoverContent
        variant={args.variant}
        side={args.side}
        align={args.align}
        sideOffset={args.sideOffset}
        closeLabel={args.closeLabel}
      >
        <PopoverTitle>{m["popover.remainingCreditTitle"]()}</PopoverTitle>
        <PopoverDescription className="mt-1">
          {m["popover.remainingCreditDescription"]()}
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  ),
};

export const Default: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="glass" />}>
        {m["popover.showGlassInfo"]()}
      </PopoverTrigger>
      <PopoverContent closeLabel={m["common.close"]()}>
        <PopoverTitle>{m["popover.remainingCreditTitle"]()}</PopoverTitle>
        <PopoverDescription className="mt-1">
          {m["popover.remainingCreditDescription"]()}
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  ),
};

export const OpenVariants: Story = {
  name: m["common.openAndVariants"](),
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-24 py-12">
      <Popover open>
        <PopoverTrigger render={<Button variant="glass" />}>
          {m["common.percent"]()}
        </PopoverTrigger>
        <PopoverContent
          variant="glass"
          side="top"
          closeLabel={m["common.close"]()}
        >
          <PopoverTitle>{m["popover.glassPanelTitle"]()}</PopoverTitle>
          <PopoverDescription className="mt-1">
            {m["popover.glassPanelDescription"]()}
          </PopoverDescription>
        </PopoverContent>
      </Popover>

      <Popover open>
        <PopoverTrigger render={<Button variant="glass" />}>
          {m["common.flatMaterial"]()}
        </PopoverTrigger>
        <PopoverContent
          variant="flat"
          side="bottom"
          closeLabel={m["common.close"]()}
        >
          <PopoverTitle>{m["popover.flatPanelTitle"]()}</PopoverTitle>
          <PopoverDescription className="mt-1">
            {m["popover.flatPanelDescription"]()}
          </PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  ),
};

export const PlacementsAndRTL: Story = {
  name: m["common.logicalPlacements"](),
  render: () => (
    <div className="grid grid-cols-2 gap-group sm:grid-cols-4">
      {(["top", "bottom", "inline-start", "inline-end"] as const).map(
        (side) => (
          <Popover key={side}>
            <PopoverTrigger render={<Button variant="glass" size="sm" />}>
              {m["common.side"]()} {side}
            </PopoverTrigger>
            <PopoverContent side={side} closeLabel={m["common.close"]()}>
              <PopoverTitle>
                {m["popover.placement"]()} {side}
              </PopoverTitle>
              <PopoverDescription className="mt-1">
                {m["popover.placementDescriptionStart"]()} {side}{" "}
                {m["popover.placementDescriptionEnd"]()}
              </PopoverDescription>
            </PopoverContent>
          </Popover>
        ),
      )}
    </div>
  ),
};

function InteractiveSettingsPopover() {
  const autoSyncId = useId();
  const [autoSync, setAutoSync] = useState(true);

  return (
    <Popover>
      <PopoverTrigger render={<Button variant="tinted" />}>
        <SlidersHorizontalIcon aria-hidden="true" />
        {m["popover.quickExportSettings"]()}
      </PopoverTrigger>
      <PopoverContent closeLabel={m["common.close"]()}>
        <PopoverTitle>{m["popover.quickSettingsTitle"]()}</PopoverTitle>
        <PopoverDescription className="mt-1">
          {m["popover.quickSettingsDescription"]()}
        </PopoverDescription>
        <div className="mt-4 flex items-center justify-between gap-group">
          <label
            htmlFor={autoSyncId}
            className="cursor-pointer text-body font-medium text-foreground"
          >
            {m["popover.autoSync"]()}
          </label>
          <Switch
            id={autoSyncId}
            checked={autoSync}
            onCheckedChange={setAutoSync}
          />
        </div>
        <div className="mt-4 flex justify-end gap-group">
          <PopoverClose render={<Button variant="brand" size="sm" />}>
            {m["popover.confirmAndClose"]()}
          </PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export const InteractiveSettings: Story = {
  name: m["popover.interactiveFormStory"](),
  render: () => <InteractiveSettingsPopover />,
};
