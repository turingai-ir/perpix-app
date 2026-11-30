import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArrowCounterClockwiseIcon,
  CropIcon,
  CursorIcon,
  DownloadSimpleIcon,
  ShapesIcon,
  TextTIcon,
} from "@phosphor-icons/react";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarSeparator,
} from "@perpix/ui/components/toolbar";

const meta = {
  title: "Components/Toolbar",
  component: Toolbar,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: "select",
      options: ["glass", "flat", "plain"],
    },
    orientation: {
      control: "select",
      options: ["horizontal", "vertical"],
    },
  },
  args: {
    variant: "glass",
    orientation: "horizontal",
  },
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const StudioCanvasToolbar: Story = {
  render: (args) => {
    const [activeTool, setActiveTool] = useState("select");

    return (
      <Toolbar {...args} aria-label="نوار ابزار استودیو">
        <ToolbarGroup aria-label="ابزارهای بوم">
          <ToolbarButton
            active={activeTool === "select"}
            onClick={() => setActiveTool("select")}
            aria-label="ابزار انتخاب"
          >
            <CursorIcon
              weight={activeTool === "select" ? "fill" : "regular"}
              aria-hidden="true"
            />
          </ToolbarButton>
          <ToolbarButton
            active={activeTool === "text"}
            onClick={() => setActiveTool("text")}
            aria-label="افزودن متن"
          >
            <TextTIcon
              weight={activeTool === "text" ? "fill" : "regular"}
              aria-hidden="true"
            />
          </ToolbarButton>
          <ToolbarButton
            active={activeTool === "shapes"}
            onClick={() => setActiveTool("shapes")}
            aria-label="افزودن شکل"
          >
            <ShapesIcon
              weight={activeTool === "shapes" ? "fill" : "regular"}
              aria-hidden="true"
            />
          </ToolbarButton>
          <ToolbarButton
            active={activeTool === "crop"}
            onClick={() => setActiveTool("crop")}
            aria-label="برش تصویر"
          >
            <CropIcon
              weight={activeTool === "crop" ? "fill" : "regular"}
              aria-hidden="true"
            />
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarSeparator />
        <ToolbarGroup aria-label="عملیات">
          <ToolbarButton aria-label="بازگشت">
            <ArrowCounterClockwiseIcon aria-hidden="true" />
          </ToolbarButton>
          <ToolbarInput
            defaultValue="100%"
            aria-label="درصد بزرگ‌نمایی"
            className="w-16 text-center"
          />
        </ToolbarGroup>
        <ToolbarSeparator />
        <ToolbarButton variant="tinted" size="default">
          <DownloadSimpleIcon aria-hidden="true" />
          خروجی
        </ToolbarButton>
      </Toolbar>
    );
  },
};

export const VerticalToolbar: Story = {
  render: () => {
    const [activeTool, setActiveTool] = useState("select");

    return (
      <Toolbar orientation="vertical" aria-label="نوار ابزار عمودی">
        <ToolbarButton
          active={activeTool === "select"}
          onClick={() => setActiveTool("select")}
          aria-label="انتخاب"
        >
          <CursorIcon aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton
          active={activeTool === "text"}
          onClick={() => setActiveTool("text")}
          aria-label="متن"
        >
          <TextTIcon aria-hidden="true" />
        </ToolbarButton>
        <ToolbarSeparator />
        <ToolbarButton
          active={activeTool === "crop"}
          onClick={() => setActiveTool("crop")}
          aria-label="برش"
        >
          <CropIcon aria-hidden="true" />
        </ToolbarButton>
      </Toolbar>
    );
  },
};
