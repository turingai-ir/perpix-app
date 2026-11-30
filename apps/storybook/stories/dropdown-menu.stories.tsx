import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CopyIcon,
  EyeIcon,
  PencilSimpleIcon,
  SparkleIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { Button } from "@perpix/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  type DropdownMenuContentProps,
} from "@perpix/ui/components/dropdown-menu";
import { m } from "../i18n";

const meta = {
  title: "Components/DropdownMenu",
  component: DropdownMenuContent,
  args: {
    variant: "glass",
    side: "bottom",
    align: "start",
    sideOffset: 6,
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
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DropdownMenuContent>;
export default meta;

type Story = StoryObj<typeof meta>;

function MenuDemo(args: DropdownMenuContentProps) {
  const [showGuides, setShowGuides] = useState(true);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="glass" />}>
        {m["dropdownMenu.actionsMenu"]()}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        variant={args.variant}
        side={args.side}
        align={args.align}
        sideOffset={args.sideOffset}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            {m["dropdownMenu.studioActions"]()}
          </DropdownMenuLabel>
          <DropdownMenuItem>
            <PencilSimpleIcon size={16} aria-hidden="true" />
            {m["dropdownMenu.editProject"]()}
          </DropdownMenuItem>
          <DropdownMenuItem>
            <CopyIcon size={16} aria-hidden="true" />
            {m["dropdownMenu.duplicateLayer"]()}
            <DropdownMenuShortcut>Ctrl+D</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem disabled>
            <SparkleIcon size={16} aria-hidden="true" />
            {m["dropdownMenu.export4kPremium"]()}
          </DropdownMenuItem>
          <DropdownMenuCheckboxItem
            checked={showGuides}
            onCheckedChange={setShowGuides}
          >
            <EyeIcon size={16} aria-hidden="true" />
            {m["dropdownMenu.showGuides"]()}
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <TrashIcon size={16} aria-hidden="true" />
          {m["common.deletePermanently"]()}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const Playground: Story = {
  render: (args) => (
    <MenuDemo
      variant={args.variant}
      side={args.side}
      align={args.align}
      sideOffset={args.sideOffset}
    />
  ),
};

export const Default: Story = {
  render: () => <MenuDemo />,
};

export const OpenVariants: Story = {
  name: m["common.openAndVariants"](),
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-36 py-16">
      <DropdownMenu open>
        <DropdownMenuTrigger render={<Button variant="glass" />}>
          {m["common.glass"]()}
        </DropdownMenuTrigger>
        <DropdownMenuContent variant="glass" side="bottom">
          <DropdownMenuItem>
            <PencilSimpleIcon size={16} aria-hidden="true" />
            {m["dropdownMenu.editTitle"]()}
          </DropdownMenuItem>
          <DropdownMenuItem>
            <CopyIcon size={16} aria-hidden="true" />
            {m["dropdownMenu.copyLink"]()}
            <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">
            <TrashIcon size={16} aria-hidden="true" />
            {m["common.delete"]()}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu open>
        <DropdownMenuTrigger render={<Button variant="glass" />}>
          {m["dropdownMenu.flatVariant"]()}
        </DropdownMenuTrigger>
        <DropdownMenuContent variant="flat" side="bottom">
          <DropdownMenuItem>
            <PencilSimpleIcon size={16} aria-hidden="true" />
            {m["dropdownMenu.editTitle"]()}
          </DropdownMenuItem>
          <DropdownMenuCheckboxItem defaultChecked>
            <EyeIcon size={16} aria-hidden="true" />
            {m["dropdownMenu.livePreview"]()}
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  ),
};

export const PlacementsAndRTL: Story = {
  name: m["common.logicalPlacements"](),
  render: () => (
    <div className="grid grid-cols-2 gap-group sm:grid-cols-4">
      {(["top", "bottom", "inline-start", "inline-end"] as const).map(
        (side) => (
          <DropdownMenu key={side}>
            <DropdownMenuTrigger render={<Button variant="glass" size="sm" />}>
              {m["common.side"]()} {side}
            </DropdownMenuTrigger>
            <DropdownMenuContent side={side}>
              <DropdownMenuGroup>
                <DropdownMenuLabel>
                  {m["common.side"]()} {side}
                </DropdownMenuLabel>
                <DropdownMenuItem>
                  {m["dropdownMenu.optionOne"]()}
                </DropdownMenuItem>
                <DropdownMenuItem>
                  {m["dropdownMenu.optionTwo"]()}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      )}
    </div>
  ),
};
