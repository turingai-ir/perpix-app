import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowLeftIcon, SparkleIcon } from "@phosphor-icons/react";
import { Link } from "@perpix/ui/components/link";

function MockRouterLink({
  to,
  ...props
}: ComponentProps<"a"> & { to: string }) {
  return <a href={`#${to}`} data-router-to={to} {...props} />;
}

const meta = {
  title: "Components/Link",
  component: Link,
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
      options: ["default", "muted", "foreground", "destructive", "plain", "glass"],
    },
    underline: {
      control: "select",
      options: ["hover", "always", "none"],
    },
    size: {
      control: "select",
      options: ["inherit", "xs", "sm", "default", "lg"],
    },
    external: {
      control: "boolean",
    },
    showExternalIcon: {
      control: "boolean",
    },
    disabled: {
      control: "boolean",
    },
  },
  args: {
    href: "#example",
    children: "مشاهده مستندات پرپیکس",
    variant: "default",
    underline: "hover",
    size: "default",
    external: false,
    showExternalIcon: false,
    disabled: false,
  },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-block rounded-card bg-card p-inset shadow-raised">
      <Link href="#default" variant="default">
        لینک اصلی (default)
      </Link>
      <Link href="#muted" variant="muted">
        لینک کم‌رنگ (muted)
      </Link>
      <Link href="#foreground" variant="foreground">
        متن اصلی (foreground)
      </Link>
      <Link href="#destructive" variant="destructive">
        لینک حذف (destructive)
      </Link>
      <Link href="#plain" variant="plain">
        لینک ساده (plain)
      </Link>
      <Link href="#glass" variant="glass" underline="none">
        <SparkleIcon aria-hidden="true" />
        لینک شیشه‌ای (glass)
      </Link>
    </div>
  ),
};

export const UnderlineAndSizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-block rounded-card bg-card p-inset shadow-raised">
      <div className="flex flex-wrap items-center gap-block">
        <Link href="#hover" underline="hover">
          زیرخط در هاور
        </Link>
        <Link href="#always" underline="always">
          همیشه زیرخط‌دار
        </Link>
        <Link href="#none" underline="none">
          بدون زیرخط
        </Link>
      </div>
      <div className="flex flex-wrap items-baseline gap-block">
        <Link href="#xs" size="xs">
          لینک خیلی کوچک
        </Link>
        <Link href="#sm" size="sm">
          لینک کوچک
        </Link>
        <Link href="#default" size="default">
          لینک استاندارد
        </Link>
        <Link href="#lg" size="lg">
          لینک بزرگ
        </Link>
      </div>
    </div>
  ),
};

export const ExternalAndRouterComposition: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-block rounded-card bg-card p-inset shadow-raised">
      <p className="text-body text-foreground">
        برای شروع کار وارد{" "}
        <Link
          render={<MockRouterLink to="/studio" />}
          underline="always"
          endIcon={<ArrowLeftIcon className="rtl:rotate-0 ltr:rotate-180" aria-hidden="true" />}
        >
          استودیوی طراحی
        </Link>{" "}
        شوید یا{" "}
        <Link
          href="https://perpix.ir"
          external
          showExternalIcon
        >
          راهنمای وب‌سایت
        </Link>{" "}
        را مطالعه کنید.
      </p>
    </div>
  ),
};

export const DisabledState: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-block rounded-card bg-card p-inset shadow-raised">
      <Link href="#disabled-text" disabled>
        لینک متنی غیرفعال
      </Link>
      <Link href="#disabled-glass" variant="glass" underline="none" disabled>
        لینک شیشه‌ای غیرفعال
      </Link>
    </div>
  ),
};
