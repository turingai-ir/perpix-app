import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CopyIcon,
  CopySimpleIcon,
  EyeIcon,
  LockIcon,
  StackIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@perpix/ui/components/context-menu";

const meta = {
  title: "Components/ContextMenu",
  component: ContextMenu,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ContextMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CanvasLayerContextMenu: Story = {
  render: () => {
    const [locked, setLocked] = useState(false);
    const [visible, setVisible] = useState(true);
    const [blendMode, setBlendMode] = useState("normal");

    return (
      <ContextMenu>
        <ContextMenuTrigger className="flex h-44 w-80 items-center justify-center rounded-overlay border border-dashed glass border-border/70 p-6 text-center text-body text-muted-foreground select-none">
          روی این ناحیه کلیک راست کنید (منوی لایه استودیو)
        </ContextMenuTrigger>
        <ContextMenuContent className="w-60">
          <ContextMenuGroup>
            <ContextMenuLabel>عملیات لایه</ContextMenuLabel>
            <ContextMenuItem>
              <CopyIcon aria-hidden="true" />
              کپی
              <ContextMenuShortcut>⌘C</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem>
              <CopySimpleIcon aria-hidden="true" />
              تکثیر لایه
              <ContextMenuShortcut>⌘D</ContextMenuShortcut>
            </ContextMenuItem>
          </ContextMenuGroup>

          <ContextMenuSeparator />

          <ContextMenuCheckboxItem
            checked={visible}
            onCheckedChange={setVisible}
          >
            <EyeIcon aria-hidden="true" />
            نمایش لایه
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={locked} onCheckedChange={setLocked}>
            <LockIcon aria-hidden="true" />
            قفل موقعیت
          </ContextMenuCheckboxItem>

          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <StackIcon aria-hidden="true" />
              حالت ترکیب (Blend)
            </ContextMenuSubTrigger>
            <ContextMenuSubContent className="w-44">
              <ContextMenuRadioGroup
                value={blendMode}
                onValueChange={setBlendMode}
              >
                <ContextMenuRadioItem value="normal">عادی</ContextMenuRadioItem>
                <ContextMenuRadioItem value="multiply">
                  Multiply
                </ContextMenuRadioItem>
                <ContextMenuRadioItem value="screen">
                  Screen
                </ContextMenuRadioItem>
              </ContextMenuRadioGroup>
            </ContextMenuSubContent>
          </ContextMenuSub>

          <ContextMenuSeparator />

          <ContextMenuItem variant="destructive">
            <TrashIcon aria-hidden="true" />
            حذف لایه
            <ContextMenuShortcut>⌫</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    );
  },
};
