import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@perpix/ui/components/button";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  type SheetSide,
} from "@perpix/ui/components/sheet";
import { m } from "../i18n";

const meta = {
  title: "Components/Sheet",
  component: SheetContent,
  args: {
    side: "bottom",
    variant: "glass",
    closeLabel: m["common.close"](),
  },
  argTypes: {
    side: {
      control: "select",
      options: ["bottom", "top", "inline-start", "inline-end"],
    },
    variant: {
      control: "inline-radio",
      options: ["glass", "flat"],
    },
    closeLabel: {
      control: "text",
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] items-center justify-center gap-group p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SheetContent>;
export default meta;

type Story = StoryObj<typeof meta>;

const sides: SheetSide[] = ["bottom", "inline-end", "inline-start", "top"];

export const Playground: Story = {
  render: (args) => (
    <Sheet>
      <SheetTrigger render={<Button variant="tinted" />}>
        {m["sheet.openSheetPlayground"]()}
      </SheetTrigger>
      <SheetContent
        side={args.side}
        variant={args.variant}
        closeLabel={args.closeLabel}
      >
        <SheetHeader>
          <SheetTitle>{m["sheet.captionTemplateSettings"]()}</SheetTitle>
          <SheetDescription>{m["sheet.bottomCloseHint"]()}</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-group py-inset">
          <Button variant="glass" className="justify-start">
            {m["sheet.vazirmatnSemiboldStyle"]()}
          </Button>
          <Button variant="glass" className="justify-start">
            {m["sheet.tiktokWordAnimation"]()}
          </Button>
          <Button variant="glass" className="justify-start">
            {m["sheet.brandGradientColor"]()}
          </Button>
        </div>
        <SheetFooter>
          <SheetClose render={<Button variant="brand" />}>
            {m["sheet.applyToAllClips"]()}
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
};

export const BottomSheet: Story = {
  name: m["sheet.bottomSheetStory"](),
  render: () => (
    <Sheet>
      <SheetTrigger render={<Button variant="tinted" />}>
        {m["sheet.projectSettings"]()}
      </SheetTrigger>
      <SheetContent side="bottom" closeLabel={m["common.close"]()}>
        <SheetHeader>
          <SheetTitle>{m["sheet.captionTemplateSettings"]()}</SheetTitle>
          <SheetDescription>{m["sheet.dragHandleHint"]()}</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-group py-inset">
          <Button variant="glass" className="justify-start">
            {m["sheet.vazirmatnSemibold"]()}
          </Button>
          <Button variant="glass" className="justify-start">
            {m["sheet.wordPopAnimation"]()}
          </Button>
          <Button variant="glass" className="justify-start">
            {m["sheet.brandPalette"]()}
          </Button>
        </div>
        <SheetFooter>
          <SheetClose render={<Button variant="brand" />}>
            {m["sheet.applyToAllClips"]()}
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
};

export const LongScrollableWithPinnedHeaderFooter: Story = {
  name: m["sheet.scrollableBodyStory"](),
  render: () => (
    <Sheet>
      <SheetTrigger render={<Button variant="glass" />}>
        {m["sheet.longScrollableList"]()}
      </SheetTrigger>
      <SheetContent side="bottom" closeLabel={m["common.close"]()}>
        <SheetHeader>
          <SheetTitle>{m["sheet.choosePaletteAnimation"]()}</SheetTitle>
          <SheetDescription>
            {m["sheet.scrollableBodyDescription"]()}
          </SheetDescription>
        </SheetHeader>
        <SheetBody className="flex flex-col gap-group py-inset-sm">
          {Array.from({ length: 15 }, (_, i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-control border border-border/50 bg-muted/60 p-inset-sm"
            >
              <div className="flex flex-col">
                <span className="text-body font-medium text-foreground">
                  {m["sheet.presetTemplateNumber"]()} {i + 1}
                </span>
                <span className="text-caption text-muted-foreground">
                  {m["sheet.animationSpeed"]()} {100 + i * 20}
                  {m["sheet.msHighReadability"]()}
                </span>
              </div>
              <Button size="sm" variant="tinted">
                {m["sheet.select"]()}
              </Button>
            </div>
          ))}
        </SheetBody>
        <SheetFooter>
          <SheetClose render={<Button variant="brand" />}>
            {m["sheet.saveAndApply"]()}
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
};

function DestructiveSheetDemo() {
  const [status, setStatus] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-group">
      <Sheet>
        <SheetTrigger render={<Button variant="destructive" />}>
          {m["sheet.mobileDeleteConfirm"]()}
        </SheetTrigger>
        <SheetContent side="bottom" closeLabel={m["common.close"]()}>
          <SheetHeader>
            <SheetTitle>{m["sheet.deleteCaptionLayer"]()}</SheetTitle>
            <SheetDescription>
              {m["sheet.destructiveSheetDescription"]()}
            </SheetDescription>
          </SheetHeader>
          <SheetFooter>
            <SheetClose
              render={<Button variant="destructive" />}
              onClick={() => setStatus(m["sheet.captionLayerDeleted"]())}
            >
              {m["sheet.confirmPermanentDelete"]()}
            </SheetClose>
            <SheetClose render={<Button variant="glass" />}>
              {m["common.cancel"]()}
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      {status ? (
        <p className="text-footnote text-destructive">{status}</p>
      ) : null}
    </div>
  );
}

export const DestructiveConfirmationSheet: Story = {
  name: m["sheet.destructiveSheetStory"](),
  render: () => <DestructiveSheetDemo />,
};

export const AllSides: Story = {
  name: m["sheet.allSidesStory"](),
  render: () => (
    <div className="flex flex-wrap gap-group">
      {sides.map((side) => (
        <Sheet key={side}>
          <SheetTrigger render={<Button variant="glass" />}>
            {m["common.side"]()} {side}
          </SheetTrigger>
          <SheetContent side={side} closeLabel={m["common.close"]()}>
            <SheetHeader>
              <SheetTitle>
                {m["sheet.slidePanel"]()} {side}
              </SheetTitle>
              <SheetDescription>
                {m["sheet.showSheetFromSide"]()} {side}
              </SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  ),
};
