import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckIcon, SlidersHorizontalIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import {
  ResponsivePicker,
  ResponsivePickerBody,
  ResponsivePickerClose,
  ResponsivePickerContent,
  ResponsivePickerDescription,
  ResponsivePickerFooter,
  ResponsivePickerHeader,
  ResponsivePickerTitle,
  ResponsivePickerTrigger,
} from "@perpix/ui/components/responsive-picker";
import { m } from "../i18n";

const OPTIONS = [
  { id: "dastkhat", label: "دستخط نیمه‌بولد", hint: "خوانا برای موبایل" },
  { id: "minimal", label: "مینیمال ساده", hint: "کنتراست بالا" },
  { id: "kinetic", label: "نمایش کلمه‌به‌کلمه", hint: "مناسب ریلز و شورتس" },
  { id: "cinema", label: "زیرنویس سینمایی", hint: "فاصله‌گذاری متعادل" },
] as const;

const meta = {
  title: "Components/ResponsivePicker",
  component: ResponsivePickerContent,
  args: {
    variant: "glass",
    side: "bottom",
    align: "center",
    sideOffset: 8,
    detent: "partial",
    scrim: true,
    closeLabel: m["common.close"](),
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
    detent: {
      control: "inline-radio",
      options: ["partial", "full"],
    },
    scrim: {
      control: "boolean",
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
} satisfies Meta<typeof ResponsivePickerContent>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <ResponsivePicker>
      <ResponsivePickerTrigger render={<Button variant="glass" />}>
        <SlidersHorizontalIcon aria-hidden="true" />
        انتخاب سبک کپشن
      </ResponsivePickerTrigger>
      <ResponsivePickerContent
        variant={args.variant}
        side={args.side}
        align={args.align}
        sideOffset={args.sideOffset}
        detent={args.detent}
        scrim={args.scrim}
        closeLabel={args.closeLabel}
      >
        <ResponsivePickerHeader>
          <ResponsivePickerTitle>سبک نمایش کپشن</ResponsivePickerTitle>
          <ResponsivePickerDescription>
            روی موبایل به‌صورت شیت پایین و روی دسکتاپ به‌صورت پاپ‌اور باز می‌شود.
          </ResponsivePickerDescription>
        </ResponsivePickerHeader>
        <ResponsivePickerBody>
          <div className="flex flex-col gap-group py-inset-sm">
            {OPTIONS.map((option) => (
              <Button
                key={option.id}
                variant="subtle"
                className="h-auto justify-between rounded-control px-3 py-2 text-start"
              >
                <span className="flex flex-col items-start">
                  <span className="text-body font-medium text-foreground">
                    {option.label}
                  </span>
                  <span className="text-caption text-muted-foreground">
                    {option.hint}
                  </span>
                </span>
              </Button>
            ))}
          </div>
        </ResponsivePickerBody>
      </ResponsivePickerContent>
    </ResponsivePicker>
  ),
};

export const Default: Story = {
  render: () => (
    <ResponsivePicker>
      <ResponsivePickerTrigger render={<Button variant="glass" />}>
        تنظیمات سریع
      </ResponsivePickerTrigger>
      <ResponsivePickerContent closeLabel={m["common.close"]()}>
        <ResponsivePickerHeader>
          <ResponsivePickerTitle>تنظیمات قالب</ResponsivePickerTitle>
          <ResponsivePickerDescription>
            برای دیدن هر دو حالت، عرض صفحه را بین موبایل و دسکتاپ تغییر دهید.
          </ResponsivePickerDescription>
        </ResponsivePickerHeader>
        <ResponsivePickerBody className="py-inset-sm text-body text-muted-foreground">
          محتوای انتخاب‌گر واکنش‌گرا با سطح شیشه‌ای و حاشیه منطقی RTL.
        </ResponsivePickerBody>
      </ResponsivePickerContent>
    </ResponsivePicker>
  ),
};

function OpenControlledDemo() {
  const [open, setOpen] = useState(true);
  const [selected, setSelected] = useState<string>(OPTIONS[0].id);

  return (
    <div className="flex flex-col items-center gap-group">
      <ResponsivePicker open={open} onOpenChange={setOpen}>
        <ResponsivePickerTrigger render={<Button variant="tinted" />}>
          {open ? "بستن انتخاب‌گر" : "باز کردن انتخاب‌گر"}
        </ResponsivePickerTrigger>
        <ResponsivePickerContent closeLabel={m["common.close"]()}>
          <ResponsivePickerHeader>
            <ResponsivePickerTitle>حالت کنترل‌شده</ResponsivePickerTitle>
            <ResponsivePickerDescription>
              وضعیت باز بودن از طریق state کنترل می‌شود.
            </ResponsivePickerDescription>
          </ResponsivePickerHeader>
          <ResponsivePickerBody>
            <div className="flex flex-col gap-group py-inset-sm">
              {OPTIONS.map((option) => {
                const isSelected = selected === option.id;
                return (
                  <Button
                    key={option.id}
                    variant="subtle"
                    aria-pressed={isSelected}
                    className="h-auto justify-between rounded-control px-3 py-2 text-start"
                    onClick={() => setSelected(option.id)}
                  >
                    <span className="flex flex-col items-start">
                      <span className="text-body font-medium text-foreground">
                        {option.label}
                      </span>
                      <span className="text-caption text-muted-foreground">
                        {option.hint}
                      </span>
                    </span>
                    {isSelected ? (
                      <CheckIcon aria-hidden="true" className="text-primary" />
                    ) : null}
                  </Button>
                );
              })}
            </div>
          </ResponsivePickerBody>
          <ResponsivePickerFooter>
            <ResponsivePickerClose
              render={<Button variant="glass" size="sm" />}
            >
              {m["common.cancel"]()}
            </ResponsivePickerClose>
            <ResponsivePickerClose
              render={<Button variant="tinted" size="sm" />}
            >
              تایید
            </ResponsivePickerClose>
          </ResponsivePickerFooter>
        </ResponsivePickerContent>
      </ResponsivePicker>
      <p className="text-footnote text-muted-foreground">
        انتخاب فعلی:{" "}
        {OPTIONS.find((item) => item.id === selected)?.label ??
          OPTIONS[0].label}
      </p>
    </div>
  );
}

export const OpenControlled: Story = {
  render: () => <OpenControlledDemo />,
};

function WithFooterDemo() {
  const [selected, setSelected] = useState<string>(OPTIONS[0].id);

  return (
    <ResponsivePicker>
      <ResponsivePickerTrigger render={<Button variant="glass" />}>
        انتخاب با فوتر
      </ResponsivePickerTrigger>
      <ResponsivePickerContent closeLabel={m["common.close"]()}>
        <ResponsivePickerHeader>
          <ResponsivePickerTitle>فونت و سبک زیرنویس</ResponsivePickerTitle>
          <ResponsivePickerDescription>
            گزینه موردنظر را انتخاب کرده و در پایان اعمال کنید.
          </ResponsivePickerDescription>
        </ResponsivePickerHeader>
        <ResponsivePickerBody>
          <div className="flex flex-col gap-group py-inset-sm">
            {OPTIONS.map((option) => {
              const isSelected = selected === option.id;
              return (
                <Button
                  key={option.id}
                  variant="subtle"
                  aria-pressed={isSelected}
                  className="h-auto justify-between rounded-control px-3 py-2 text-start"
                  onClick={() => setSelected(option.id)}
                >
                  <span className="flex flex-col items-start">
                    <span className="text-body font-medium text-foreground">
                      {option.label}
                    </span>
                    <span className="text-caption text-muted-foreground">
                      {option.hint}
                    </span>
                  </span>
                  {isSelected ? (
                    <CheckIcon aria-hidden="true" className="text-primary" />
                  ) : null}
                </Button>
              );
            })}
          </div>
        </ResponsivePickerBody>
        <ResponsivePickerFooter>
          <ResponsivePickerClose render={<Button variant="glass" size="sm" />}>
            {m["common.cancel"]()}
          </ResponsivePickerClose>
          <ResponsivePickerClose render={<Button variant="tinted" size="sm" />}>
            اعمال
          </ResponsivePickerClose>
        </ResponsivePickerFooter>
      </ResponsivePickerContent>
    </ResponsivePicker>
  );
}

export const WithFooter: Story = {
  render: () => <WithFooterDemo />,
};
