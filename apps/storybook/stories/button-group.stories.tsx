import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  RotateCwIcon,
  RotateCcwIcon,
  ChevronDownIcon,
  DownloadIcon,
  ZoomOutIcon,
  ZoomInIcon,
} from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "@perpix/ui/components/button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@perpix/ui/components/dropdown-menu";

const meta = {
  title: "Components/ButtonGroup",
  component: ButtonGroup,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    orientation: {
      control: "select",
      options: ["horizontal", "vertical"],
    },
    attached: {
      control: "boolean",
    },
    shape: {
      control: "select",
      options: ["rounded", "pill"],
    },
    variant: {
      control: "select",
      options: ["glass", "tinted", "outline", "none"],
    },
  },
  args: {
    orientation: "horizontal",
    attached: true,
    shape: "rounded",
    variant: "glass",
  },
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ZoomControls: Story = {
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="glass" size="icon" aria-label="کوچک‌نمایی">
        <ZoomOutIcon aria-hidden="true" />
      </Button>
      <ButtonGroupText>۱۰۰٪</ButtonGroupText>
      <Button variant="glass" size="icon" aria-label="بزرگ‌نمایی">
        <ZoomInIcon aria-hidden="true" />
      </Button>
    </ButtonGroup>
  ),
};

export const SplitExportButton: Story = {
  render: () => (
    <ButtonGroup variant="tinted">
      <Button variant="tinted">
        <DownloadIcon aria-hidden="true" />
        خروجی PNG
      </Button>
      <ButtonGroupSeparator />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="tinted" size="icon" aria-label="سایر فرمت‌ها" />
          }
        >
          <ChevronDownIcon aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>خروجی WebP</DropdownMenuItem>
          <DropdownMenuItem>خروجی JPG</DropdownMenuItem>
          <DropdownMenuItem>کپی در کلیپ‌بورد</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  ),
};

export const UndoRedoSpaced: Story = {
  render: () => (
    <ButtonGroup attached={false}>
      <Button variant="glass" size="sm">
        <RotateCcwIcon aria-hidden="true" />
        بازگشت
      </Button>
      <Button variant="glass" size="sm">
        <RotateCwIcon aria-hidden="true" />
        انجام مجدد
      </Button>
    </ButtonGroup>
  ),
};

export const VerticalGroup: Story = {
  render: () => (
    <ButtonGroup orientation="vertical">
      <Button variant="glass" size="icon" aria-label="بزرگ‌نمایی">
        <ZoomInIcon aria-hidden="true" />
      </Button>
      <ButtonGroupSeparator orientation="horizontal" />
      <Button variant="glass" size="icon" aria-label="کوچک‌نمایی">
        <ZoomOutIcon aria-hidden="true" />
      </Button>
    </ButtonGroup>
  ),
};
