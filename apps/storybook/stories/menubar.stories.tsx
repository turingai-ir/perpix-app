import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CopyIcon,
  ShareIcon,
  FilePlusIcon,
  FolderOpenIcon,
  ScissorsIcon,
  TrashIcon,
} from "@animateicons/react/lucide";
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@perpix/ui/components/menubar";
import { m } from "../i18n";

const meta = {
  title: "Components/Menubar",
  component: Menubar,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-start justify-center p-inset-lg pt-16">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: "select",
      options: ["glass", "flat", "solid"],
    },
    size: {
      control: "select",
      options: ["sm", "default"],
    },
    disabled: {
      control: "boolean",
    },
  },
  args: {
    variant: "glass",
    size: "default",
    disabled: false,
  },
} satisfies Meta<typeof Menubar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function PlaygroundRender(args) {
    const [showGrid, setShowGrid] = useState(true);
    const [showRulers, setShowRulers] = useState(false);
    const [zoom, setZoom] = useState("100");

    return (
      <Menubar {...args}>
        <MenubarMenu>
          <MenubarTrigger>{m["menubar.fileMenu"]()}</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              <FilePlusIcon aria-hidden="true" />
              {m["common.newProject"]()}
              <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              <FolderOpenIcon aria-hidden="true" />
              {m["menubar.open"]()}
              <MenubarShortcut>⌘O</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>
                <ShareIcon aria-hidden="true" />
                {m["menubar.export"]()}
              </MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>{m["menubar.exportPng"]()}</MenubarItem>
                <MenubarItem>{m["menubar.exportWebp"]()}</MenubarItem>
                <MenubarItem>{m["menubar.exportMp4"]()}</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem variant="destructive">
              <TrashIcon aria-hidden="true" />
              {m["common.deleteProject"]()}
              <MenubarShortcut>⌘⌫</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>

        <MenubarMenu>
          <MenubarTrigger>{m["menubar.edit"]()}</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              {m["menubar.undo"]()}
              <MenubarShortcut>⌘Z</MenubarShortcut>
            </MenubarItem>
            <MenubarItem disabled>
              {m["menubar.redo"]()}
              <MenubarShortcut>⇧⌘Z</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>
              <ScissorsIcon aria-hidden="true" />
              {m["menubar.cut"]()}
              <MenubarShortcut>⌘X</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              <CopyIcon aria-hidden="true" />
              {m["menubar.copy"]()}
              <MenubarShortcut>⌘C</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>

        <MenubarMenu>
          <MenubarTrigger>{m["menubar.view"]()}</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem
              checked={showGrid}
              onCheckedChange={setShowGrid}
            >
              {m["menubar.showGrid"]()}
            </MenubarCheckboxItem>
            <MenubarCheckboxItem
              checked={showRulers}
              onCheckedChange={setShowRulers}
            >
              {m["menubar.showRulers"]()}
            </MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarGroup>
              <MenubarLabel>{m["menubar.zoom"]()}</MenubarLabel>
              <MenubarRadioGroup value={zoom} onValueChange={setZoom}>
                <MenubarRadioItem value="50">
                  {m["menubar.zoom50"]()}
                </MenubarRadioItem>
                <MenubarRadioItem value="100">
                  {m["menubar.zoom100"]()}
                </MenubarRadioItem>
                <MenubarRadioItem value="200">
                  {m["menubar.zoom200"]()}
                </MenubarRadioItem>
              </MenubarRadioGroup>
            </MenubarGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    );
  },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-block">
      {(["glass", "flat", "solid"] as const).map((variant) => (
        <div key={variant} className="flex flex-col gap-2">
          <span className="text-footnote text-muted-foreground">{variant}</span>
          <Menubar variant={variant}>
            <MenubarMenu>
              <MenubarTrigger>{m["menubar.file"]()}</MenubarTrigger>
              <MenubarContent variant={variant === "flat" ? "flat" : "glass"}>
                <MenubarItem>{m["common.new"]()}</MenubarItem>
                <MenubarItem>{m["common.save"]()}</MenubarItem>
              </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
              <MenubarTrigger>{m["menubar.tools"]()}</MenubarTrigger>
              <MenubarContent variant={variant === "flat" ? "flat" : "glass"}>
                <MenubarItem>{m["common.settings"]()}</MenubarItem>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
        </div>
      ))}
    </div>
  ),
};

export const DisabledState: Story = {
  args: {
    disabled: true,
  },
  render: (args) => (
    <Menubar {...args}>
      <MenubarMenu>
        <MenubarTrigger>{m["menubar.fileMenu"]()}</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>{m["common.new"]()}</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>{m["menubar.edit"]()}</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>{m["menubar.undo"]()}</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  ),
};
