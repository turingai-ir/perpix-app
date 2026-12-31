import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScrollArea } from "@perpix/ui/components/scroll-area";

const meta = {
  title: "Components/ScrollArea",
  component: ScrollArea,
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
      options: ["vertical", "horizontal", "both"],
    },
  },
  args: {
    orientation: "vertical",
  },
} satisfies Meta<typeof ScrollArea>;

export default meta;
type Story = StoryObj<typeof meta>;

const LAYERS = Array.from({ length: 18 }, (_, i) => `لایه متن شماره ${i + 1}`);

export const LayersPanel: Story = {
  render: (args) => (
    <ScrollArea
      {...args}
      className="h-72 w-72 rounded-overlay glass p-2 shadow-popover"
    >
      <div className="flex flex-col gap-1 pe-2">
        {LAYERS.map((layer) => (
          <div
            key={layer}
            className="flex min-h-9 items-center rounded-control px-3 text-footnote text-foreground hover:bg-foreground/6"
          >
            {layer}
          </div>
        ))}
      </div>
    </ScrollArea>
  ),
};

export const HorizontalFilmstrip: Story = {
  render: () => (
    <ScrollArea
      orientation="horizontal"
      className="w-96 rounded-overlay glass p-3 shadow-popover"
    >
      <div className="flex w-max gap-3 pb-2">
        {Array.from({ length: 10 }, (_, i) => (
          <div
            key={i}
            className="flex size-20 shrink-0 items-center justify-center rounded-control glass-subtle text-footnote font-medium tabular-nums"
          >
            فریم {i + 1}
          </div>
        ))}
      </div>
    </ScrollArea>
  ),
};
