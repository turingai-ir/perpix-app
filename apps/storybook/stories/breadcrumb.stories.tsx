import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { HouseIcon } from "@phosphor-icons/react";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@perpix/ui/components/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@perpix/ui/components/dropdown-menu";

function MockRouterLink({
  to,
  ...props
}: ComponentProps<"a"> & { to: string }) {
  return <a href={`#${to}`} data-router-to={to} {...props} />;
}

const meta = {
  title: "Components/Breadcrumb",
  component: Breadcrumb,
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
      options: ["plain", "solid", "glass"],
    },
    size: {
      control: "select",
      options: ["sm", "default"],
    },
  },
  args: {
    variant: "plain",
    size: "default",
    label: "مسیر ناوبری",
  },
} satisfies Meta<typeof Breadcrumb>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Breadcrumb {...args}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink
            render={<MockRouterLink to="/" />}
            className="gap-1"
          >
            <HouseIcon className="size-3.5" aria-hidden="true" />
            خانه
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink render={<MockRouterLink to="/projects" />}>
            پروژه‌ها
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>تنظیمات زیرنویس</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-block">
      {(["plain", "solid", "glass"] as const).map((variant) => (
        <div key={variant} className="flex flex-col gap-1.5">
          <span className="text-caption text-muted-foreground">{variant}</span>
          <Breadcrumb variant={variant} label="مسیر ناوبری">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#home">خانه</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="#studio">استودیو</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>خروجی نهایی</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      ))}
    </div>
  ),
};

export const CollapsedWithDropdown: Story = {
  render: () => (
    <Breadcrumb variant="solid" label="مسیر ناوبری">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#home">خانه</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="نمایش مسیرهای پنهان‌شده"
              className="relative flex size-7 items-center justify-center rounded-control focus-ring hover:bg-muted/70 pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-11 pointer-coarse:before:min-w-11"
            >
              <BreadcrumbEllipsis label="مسیرهای بیشتر" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>مستندات</DropdownMenuItem>
              <DropdownMenuItem>کامپوننت‌ها</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#ui">رابط کاربری</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>مسیر راهنما</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
};

export const CustomSeparatorAndDisabled: Story = {
  render: () => (
    <Breadcrumb label="مسیر ناوبری">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#home">خانه</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink href="#archived" disabled>
            بخش آرشیوشده
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>جزئیات</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
};
