import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@perpix/ui/components/accordion";

const meta = {
  title: "Components/Accordion",
  component: Accordion,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <div className="w-full max-w-lg">
          <Story />
        </div>
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "plain", "glass"],
    },
    multiple: {
      control: "boolean",
    },
    disabled: {
      control: "boolean",
    },
  },
  args: {
    variant: "default",
    multiple: false,
    disabled: false,
  },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Accordion {...args} defaultValue={["typography"]}>
      <AccordionItem value="typography">
        <AccordionTrigger>تنظیمات فونت و تایپوگرافی</AccordionTrigger>
        <AccordionContent>
          انتخاب فونت فارسی، اندازه متن، فاصله خطوط و ترازبندی خودکار برای
          زیرنویس‌های استودیویی.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="appearance">
        <AccordionTrigger>رنگ، حاشیه و سایه</AccordionTrigger>
        <AccordionContent>
          تنظیم رنگ پس‌زمینه کادر زیرنویس، میزان شفافیت، حاشیه نرم و عمق
          سایه.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="export" disabled>
        <AccordionTrigger>خروجی پیشرفته (به‌زودی)</AccordionTrigger>
        <AccordionContent>
          پیکربندی کدک ویدیو و نرخ فریم خروجی.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col gap-block">
      {(["default", "plain", "glass"] as const).map((variant) => (
        <div key={variant} className="flex flex-col gap-1.5">
          <span className="text-caption text-muted-foreground">{variant}</span>
          <Accordion variant={variant} defaultValue={["item-1"]}>
            <AccordionItem value="item-1">
              <AccordionTrigger>بخش اول ({variant})</AccordionTrigger>
              <AccordionContent>
                محتوای نمونه برای بررسی فاصله‌گذاری و انیمیشن باز و بسته شدن.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger>بخش دوم ({variant})</AccordionTrigger>
              <AccordionContent>
                جزئیات تکمیلی تنظیمات استودیو.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      ))}
    </div>
  ),
};
