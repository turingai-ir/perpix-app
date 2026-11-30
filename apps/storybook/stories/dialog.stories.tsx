import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@perpix/ui/components/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@perpix/ui/components/dialog";
import { m } from "../i18n";

const meta = {
  title: "Components/Dialog",
  component: DialogContent,
  args: {
    variant: "glass",
    size: "sm",
    closeLabel: m["common.close"](),
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["glass", "flat"],
    },
    size: {
      control: "select",
      options: ["sm", "default", "lg", "xl", "full"],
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
} satisfies Meta<typeof DialogContent>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Dialog>
      <DialogTrigger render={<Button variant="tinted" />}>
        {m["dialog.openPlaygroundModal"]()}
      </DialogTrigger>
      <DialogContent
        variant={args.variant}
        size={args.size}
        closeLabel={args.closeLabel}
      >
        <DialogHeader>
          <DialogTitle>{m["dialog.exportVideoTitle"]()}</DialogTitle>
          <DialogDescription>
            {m["dialog.exportVideoDescription"]()}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="tinted" />}>
            {m["dialog.confirmAndContinue"]()}
          </DialogClose>
          <DialogClose render={<Button variant="glass" />}>
            {m["common.cancel"]()}
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const Default: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="tinted" />}>
        {m["dialog.openGlassModal"]()}
      </DialogTrigger>
      <DialogContent closeLabel={m["common.close"]()}>
        <DialogHeader>
          <DialogTitle>{m["dialog.exportVideoTitle"]()}</DialogTitle>
          <DialogDescription>
            {m["dialog.exportVideoDescription"]()}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="tinted" />}>
            {m["dialog.confirmAndContinue"]()}
          </DialogClose>
          <DialogClose render={<Button variant="glass" />}>
            {m["common.cancel"]()}
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

function DestructiveDialogDemo() {
  const [deleted, setDeleted] = useState(false);

  return (
    <div className="flex flex-col items-center gap-group">
      <Dialog>
        <DialogTrigger render={<Button variant="destructive" />}>
          {m["dialog.deleteProjectTrigger"]()}
        </DialogTrigger>
        <DialogContent closeLabel={m["common.close"]()}>
          <DialogHeader>
            <DialogTitle>{m["dialog.deleteVideoTitle"]()}</DialogTitle>
            <DialogDescription>
              {m["dialog.deleteVideoDescription"]()}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose
              render={<Button variant="destructive" />}
              onClick={() => setDeleted(true)}
            >
              {m["common.deletePermanently"]()}
            </DialogClose>
            <DialogClose render={<Button variant="glass" />}>
              {m["common.cancel"]()}
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {deleted ? (
        <p className="text-footnote text-destructive">
          {m["dialog.videoDeleted"]()}
        </p>
      ) : null}
    </div>
  );
}

export const DestructiveAlert: Story = {
  name: m["dialog.destructiveAlertStory"](),
  render: () => <DestructiveDialogDemo />,
};

export const LongScrollableWithPinnedHeaderFooter: Story = {
  name: m["dialog.pinnedHeaderFooterStory"](),
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="glass" />}>
        {m["dialog.termsAndConditions"]()}
      </DialogTrigger>
      <DialogContent size="default" closeLabel={m["common.close"]()}>
        <DialogHeader>
          <DialogTitle>{m["dialog.termsTitle"]()}</DialogTitle>
          <DialogDescription>
            {m["dialog.termsDescription"]()}
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-3 text-body leading-relaxed text-muted-foreground">
          <p>{m["dialog.termsClauseProcessing"]()}</p>
          <p>{m["dialog.termsClauseRetention"]()}</p>
          <p>{m["dialog.termsClauseTouchTargets"]()}</p>
          <p>{m["dialog.termsClauseHaptics"]()}</p>
          <p>{m["dialog.termsClauseLiquidGlass"]()}</p>
          <p>{m["dialog.termsClauseOffline"]()}</p>
          <p>{m["dialog.termsClauseGpu"]()}</p>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="brand" />}>
            {m["dialog.acceptTermsAndContinue"]()}
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const SizeVariants: Story = {
  name: m["dialog.sizesAndVariantsStory"](),
  render: () => (
    <div className="flex flex-wrap justify-center gap-group">
      {(["sm", "default", "lg", "xl", "full"] as const).map((size) => (
        <Dialog key={size}>
          <DialogTrigger render={<Button variant="glass" size="sm" />}>
            {m["common.size"]()} {size}
          </DialogTrigger>
          <DialogContent size={size} closeLabel={m["common.close"]()}>
            <DialogHeader>
              <DialogTitle>
                {m["common.size"]()} {size}
              </DialogTitle>
              <DialogDescription>
                {m["dialog.widthProfileDescription"]()} {size}.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="tinted" />}>
                {m["dialog.confirm"]()}
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ))}

      <Dialog>
        <DialogTrigger render={<Button variant="outline" size="sm" />}>
          {m["common.flatMaterial"]()}
        </DialogTrigger>
        <DialogContent
          variant="flat"
          size="default"
          closeLabel={m["common.close"]()}
        >
          <DialogHeader>
            <DialogTitle>{m["dialog.flatModeTitle"]()}</DialogTitle>
            <DialogDescription>
              {m["dialog.flatModeDescription"]()}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="tinted" />}>
              {m["dialog.confirm"]()}
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  ),
};
