import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  BellIcon,
  CheckCircleIcon,
  SparkleIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { Avatar } from "@perpix/ui/components/avatar";
import { Badge, BadgeAnchor } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";

const meta = {
  title: "Components/Badge",
  component: Badge,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
  args: {
    children: "جدید",
    variant: "glass",
    shape: "pill",
    size: "default",
    dot: false,
    dotVariant: "default",
    pulse: false,
    ping: false,
    showZero: true,
    overflowCount: 99,
  },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "default",
        "glass",
        "tinted",
        "brand",
        "info",
        "success",
        "warning",
        "destructive",
        "outline",
        "subtle",
      ],
    },
    shape: {
      control: "select",
      options: ["rounded", "pill"],
    },
    size: {
      control: "select",
      options: ["xs", "sm", "default"],
    },
    dot: { control: "boolean" },
    dotVariant: {
      control: "select",
      options: ["default", "info", "success", "destructive", "warning", "brand"],
    },
    pulse: { control: "boolean" },
    ping: { control: "boolean" },
    showZero: { control: "boolean" },
    count: { control: "number" },
    overflowCount: { control: "number" },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllVariants: Story = {
  render: () => (
    <div className="flex max-w-lg flex-wrap items-center justify-center gap-group">
      <Badge variant="default">پیش‌فرض</Badge>
      <Badge variant="brand">
        <SparkleIcon aria-hidden="true" />
        ویژه
      </Badge>
      <Badge variant="tinted">در حال پردازش</Badge>
      <Badge variant="info">اطلاعیه</Badge>
      <Badge variant="glass">نسخه پیش‌نمایش</Badge>
      <Badge variant="success">
        <CheckCircleIcon aria-hidden="true" />
        تکمیل شده
      </Badge>
      <Badge variant="warning">در انتظار تایید</Badge>
      <Badge variant="destructive">
        <WarningCircleIcon aria-hidden="true" />
        ناموفق
      </Badge>
      <Badge variant="outline">پیش‌نویس</Badge>
      <Badge variant="subtle">غیرفعال</Badge>
    </div>
  ),
};

export const StatusDotsAndLivePing: Story = {
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-group">
      <Badge variant="glass" dot dotVariant="success" ping>
        پردازش زنده
      </Badge>
      <Badge variant="glass" dot dotVariant="brand" pulse>
        در حال تولید
      </Badge>
      <Badge variant="glass" dot dotVariant="info">
        آماده
      </Badge>
      <Badge variant="glass" dot dotVariant="warning">
        در صف انتظار
      </Badge>
      <Badge variant="glass" dot dotVariant="destructive">
        خطای سرور
      </Badge>
    </div>
  ),
};

export const CountAndAnchoredBadges: Story = {
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-section">
      <div className="flex items-center gap-group">
        <Badge variant="tinted" count={5} />
        <Badge variant="brand" count={42} />
        <Badge variant="destructive" count={128} overflowCount={99} />
        <Badge variant="glass" count={0} showZero={false} />
      </div>

      <div className="flex items-center gap-block">
        <BadgeAnchor
          badge={<Badge variant="destructive" size="xs" count={4} />}
        >
          <Button type="button" variant="glass" size="icon" aria-label="اعلان‌ها">
            <BellIcon aria-hidden="true" />
          </Button>
        </BadgeAnchor>

        <BadgeAnchor
          placement="bottom-end"
          overlap="circular"
          badge={<Badge variant="success" size="xs" dot dotVariant="success" ping />}
        >
          <Avatar name="سارا محمدی" />
        </BadgeAnchor>
      </div>
    </div>
  ),
};

export const SizesAndShapes: Story = {
  render: () => (
    <div className="flex flex-col items-center gap-block">
      <div className="flex flex-wrap items-center gap-group">
        <Badge shape="pill" size="xs">
          خیلی کوچک
        </Badge>
        <Badge shape="pill" size="sm">
          کوچک
        </Badge>
        <Badge shape="pill" size="default">
          استاندارد
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-group">
        <Badge shape="rounded" size="xs" variant="tinted">
          خیلی کوچک
        </Badge>
        <Badge shape="rounded" size="sm" variant="tinted">
          کوچک
        </Badge>
        <Badge shape="rounded" size="default" variant="tinted">
          استاندارد
        </Badge>
      </div>
    </div>
  ),
};
