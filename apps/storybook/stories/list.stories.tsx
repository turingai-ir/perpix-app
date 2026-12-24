import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ClockIcon,
  CopyIcon,
  FilmIcon,
  MoveIcon,
  ScissorsIcon,
  SparklesIcon,
  TrashIcon,
  Volume2Icon,
  VolumeXIcon,
} from "@animateicons/react/lucide";
import { ActionTile } from "@perpix/ui/components/action-tile";
import { Card } from "@perpix/ui/components/card";
import { List, ListButton, ListSwitch } from "@perpix/ui/components/list";

const meta = {
  title: "Components/List",
  component: List,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <div className="w-full max-w-sm">
          <Story />
        </div>
      </div>
    ),
  ],
  argTypes: {
    variant: { control: "select", options: ["flat", "subtle"] },
  },
  args: { variant: "flat" },
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Playground(args) {
    const [sound, setSound] = useState(true);
    return (
      <List {...args}>
        <ListSwitch
          icon={<Volume2Icon aria-hidden />}
          description="خاموش که باشه، خروجی هم صدا نداره."
          checked={sound}
          onCheckedChange={setSound}
        >
          صدای ویدیو
        </ListSwitch>
        <ListButton icon={<ClockIcon aria-hidden />} navigates>
          زمان نمایش
        </ListButton>
        <ListButton icon={<FilmIcon aria-hidden />} disabled>
          باز کردن تایم‌لاین
        </ListButton>
        <ListButton icon={<TrashIcon aria-hidden />} destructive>
          حذف
        </ListButton>
      </List>
    );
  },
};

/** Actions as tiles, settings as rows, the destructive one apart: the studio's edit menu. */
export const WithActionTiles: Story = {
  render: function WithActionTiles() {
    const [sound, setSound] = useState(false);
    const [moving, setMoving] = useState(true);
    return (
      <Card variant="default">
        <div className="grid grid-cols-4 gap-2">
          <ActionTile icon={<ScissorsIcon aria-hidden />} disabled>
            برش
          </ActionTile>
          <ActionTile icon={<CopyIcon aria-hidden />}>کپی</ActionTile>
          <ActionTile icon={<SparklesIcon aria-hidden />}>انیمیشن</ActionTile>
          <ActionTile
            icon={<MoveIcon aria-hidden />}
            pressed={moving}
            onClick={() => setMoving(!moving)}
          >
            جابه‌جایی
          </ActionTile>
        </div>
        <List variant="subtle">
          <ListSwitch
            icon={
              sound ? <Volume2Icon aria-hidden /> : <VolumeXIcon aria-hidden />
            }
            checked={sound}
            onCheckedChange={setSound}
          >
            صدای ویدیو
          </ListSwitch>
          <ListButton icon={<ClockIcon aria-hidden />} navigates>
            زمان نمایش
          </ListButton>
        </List>
        <List variant="subtle">
          <ListButton icon={<TrashIcon aria-hidden />} destructive>
            حذف
          </ListButton>
        </List>
      </Card>
    );
  },
};
