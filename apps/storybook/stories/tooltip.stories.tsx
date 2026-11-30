import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArrowCounterClockwiseIcon,
  FloppyDiskIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { Button } from "@perpix/ui/components/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@perpix/ui/components/tooltip";
import { m } from "../i18n";

const meta = {
  title: "Components/Tooltip",
  component: TooltipContent,
  args: {
    variant: "night",
    side: "top",
    align: "center",
    sideOffset: 6,
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["night", "glass"],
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
        <TooltipProvider delay={150}>
          <Story />
        </TooltipProvider>
      </div>
    ),
  ],
} satisfies Meta<typeof TooltipContent>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Tooltip>
      <TooltipTrigger render={<Button variant="glass" />}>
        {m["tooltip.undoLabel"]()}
      </TooltipTrigger>
      <TooltipContent
        variant={args.variant}
        side={args.side}
        align={args.align}
        sideOffset={args.sideOffset}
      >
        <span className="inline-flex items-center gap-1.5">
          <span>{m["tooltip.backToPreviousStep"]()}</span>
          <kbd
            dir="ltr"
            className="rounded bg-current/15 px-1.5 py-0.5 text-caption font-medium"
          >
            Ctrl+Z
          </kbd>
        </span>
      </TooltipContent>
    </Tooltip>
  ),
};

export const OpenVariants: Story = {
  name: m["common.openAndVariants"](),
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-16 py-8">
      <Tooltip open>
        <TooltipTrigger render={<Button variant="glass" />}>
          {m["tooltip.nightMaterial"]()}
        </TooltipTrigger>
        <TooltipContent variant="night" side="top">
          {m["tooltip.highContrastHint"]()}
        </TooltipContent>
      </Tooltip>

      <Tooltip open>
        <TooltipTrigger render={<Button variant="glass" />}>
          {m["common.percent"]()}
        </TooltipTrigger>
        <TooltipContent variant="glass" side="bottom">
          {m["tooltip.glassHint"]()}
        </TooltipContent>
      </Tooltip>
    </div>
  ),
};

export const PlacementsAndRTL: Story = {
  name: m["common.logicalPlacements"](),
  render: () => (
    <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
      <Tooltip>
        <TooltipTrigger render={<Button variant="glass" size="sm" />}>
          {m["tooltip.top"]()}
        </TooltipTrigger>
        <TooltipContent side="top">{m["tooltip.showAbove"]()}</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger render={<Button variant="glass" size="sm" />}>
          {m["tooltip.bottom"]()}
        </TooltipTrigger>
        <TooltipContent side="bottom">
          {m["tooltip.showBelow"]()}
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger render={<Button variant="glass" size="sm" />}>
          {m["tooltip.inlineStart"]()}
        </TooltipTrigger>
        <TooltipContent side="inline-start">
          {m["tooltip.inlineStartHint"]()}
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger render={<Button variant="glass" size="sm" />}>
          {m["tooltip.inlineEnd"]()}
        </TooltipTrigger>
        <TooltipContent side="inline-end">
          {m["tooltip.inlineEndHint"]()}
        </TooltipContent>
      </Tooltip>
    </div>
  ),
};

export const IconButtonsWithShortcuts: Story = {
  name: m["tooltip.iconButtonsStory"](),
  render: () => (
    <div className="flex items-center gap-group">
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="glass"
              size="icon"
              aria-label={m["tooltip.undoAriaLabel"]()}
            />
          }
        >
          <ArrowCounterClockwiseIcon aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>
          <span className="inline-flex items-center gap-1.5">
            <span>{m["tooltip.undoAriaLabel"]()}</span>
            <kbd
              dir="ltr"
              className="rounded bg-current/15 px-1.5 py-0.5 text-caption font-medium"
            >
              Ctrl+Z
            </kbd>
          </span>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="tinted"
              size="icon"
              aria-label={m["common.save"]()}
            />
          }
        >
          <FloppyDiskIcon aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>
          <span className="inline-flex items-center gap-1.5">
            <span>{m["tooltip.saveProject"]()}</span>
            <kbd
              dir="ltr"
              className="rounded bg-current/15 px-1.5 py-0.5 text-caption font-medium"
            >
              Ctrl+S
            </kbd>
          </span>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="destructive"
              size="icon"
              aria-label={m["common.delete"]()}
            />
          }
        >
          <TrashIcon aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>{m["tooltip.deleteSelectedLayer"]()}</TooltipContent>
      </Tooltip>
    </div>
  ),
};
