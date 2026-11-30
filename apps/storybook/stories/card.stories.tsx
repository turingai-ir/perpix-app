import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SparkleIcon } from "@phosphor-icons/react";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMedia,
  CardTitle,
} from "@perpix/ui/components/card";

const meta = {
  title: "Components/Card",
  component: Card,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <div className="w-full max-w-3xl">
          <Story />
        </div>
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "subtle", "outline", "glass", "flat"],
    },
    padding: {
      control: "select",
      options: ["none", "sm", "default", "lg"],
    },
    interactive: {
      control: "boolean",
    },
    selected: {
      control: "boolean",
    },
    disabled: {
      control: "boolean",
    },
  },
  args: {
    variant: "default",
    padding: "default",
    interactive: false,
    selected: false,
    disabled: false,
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Card {...args} className="mx-auto max-w-md">
      <CardHeader>
        <CardTitle>پروژه زیرنویس هوشمند</CardTitle>
        <CardDescription>
          آخرین به‌روزرسانی: ۵ دقیقه پیش
        </CardDescription>
        <CardAction>
          <Badge variant="success" dot>
            آماده
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-subhead text-muted-foreground">
          همگام‌سازی خودکار زیرنویس فارسی و انگلیسی با فونت وزیرمتن و خروجی
          استاندارد استودیویی.
        </p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button type="button" variant="subtle" size="sm">
          پیش‌نمایش
        </Button>
        <Button type="button" variant="tinted" size="sm">
          باز کردن استودیو
        </Button>
      </CardFooter>
    </Card>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="grid grid-cols-1 gap-block sm:grid-cols-2 lg:grid-cols-3">
      {(["default", "subtle", "outline", "glass", "flat"] as const).map(
        (variant) => (
          <Card key={variant} variant={variant}>
            <CardHeader>
              <CardTitle>{variant}</CardTitle>
              <CardDescription>سطح بصری کارت</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-footnote text-muted-foreground">
                محتوای نمونه برای نمایش خوانایی و کنتراست در هر دو تم روشن و
                تاریک.
              </p>
            </CardContent>
          </Card>
        ),
      )}
    </div>
  ),
};

export const InteractiveAndSelectable: Story = {
  render: () => {
    const [selectedPlan, setSelectedPlan] = useState("pro");

    return (
      <div className="grid grid-cols-1 gap-block sm:grid-cols-3">
        {[
          { id: "starter", title: "پایه", desc: "مناسب شروع سریع" },
          { id: "pro", title: "حرفه‌ای", desc: "امکانات کامل استودیو" },
        ].map((plan) => (
          <Card
            key={plan.id}
            interactive
            selected={selectedPlan === plan.id}
            render={
              <button
                type="button"
                className="text-start"
                onClick={() => setSelectedPlan(plan.id)}
              />
            }
          >
            <CardHeader>
              <CardTitle>{plan.title}</CardTitle>
              <CardDescription>{plan.desc}</CardDescription>
              <CardAction>
                {selectedPlan === plan.id ? (
                  <Badge variant="tinted">انتخاب‌شده</Badge>
                ) : null}
              </CardAction>
            </CardHeader>
          </Card>
        ))}

        <Card
          interactive
          disabled
          render={<button type="button" className="text-start" />}
        >
          <CardHeader>
            <CardTitle>سازمانی</CardTitle>
            <CardDescription>به‌زودی فعال می‌شود</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  },
};

export const MediaCard: Story = {
  render: () => (
    <Card className="mx-auto max-w-sm">
      <CardMedia className="flex aspect-video items-center justify-center bg-linear-to-br from-magenta-brand/20 via-violet-brand/20 to-cyan-brand/20">
        <SparkleIcon className="size-8 text-primary" aria-hidden="true" />
      </CardMedia>
      <CardHeader>
        <CardTitle>افزایش کیفیت تصویر</CardTitle>
        <CardDescription>وضوح 4K با حفظ جزئیات طبیعی</CardDescription>
      </CardHeader>
      <CardFooter className="justify-between">
        <span className="text-footnote text-muted-foreground">۱۲۰ اعتبار</span>
        <Button type="button" variant="tinted" size="sm">
          شروع پردازش
        </Button>
      </CardFooter>
    </Card>
  ),
};
