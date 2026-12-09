import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { HouseIcon } from "@animateicons/react/lucide";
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
import { m } from "../i18n";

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
    label: m["breadcrumb.navigationPath"](),
  },
} satisfies Meta<typeof Breadcrumb>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Breadcrumb {...args}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<MockRouterLink to="/" />} className="gap-1">
            <HouseIcon className="size-3.5" aria-hidden="true" />
            {m["common.home"]()}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink render={<MockRouterLink to="/projects" />}>
            {m["common.projects"]()}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{m["breadcrumb.subtitleSettings"]()}</BreadcrumbPage>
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
          <Breadcrumb
            variant={variant}
            label={m["breadcrumb.navigationPath"]()}
          >
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#home">
                  {m["common.home"]()}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="#studio">
                  {m["common.studio"]()}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{m["common.finalOutput"]()}</BreadcrumbPage>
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
    <Breadcrumb variant="solid" label={m["breadcrumb.navigationPath"]()}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#home">{m["common.home"]()}</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={m["breadcrumb.showHiddenPaths"]()}
              className="relative flex size-7 items-center justify-center rounded-control focus-ring hover:bg-muted/70 pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch"
            >
              <BreadcrumbEllipsis label={m["breadcrumb.morePaths"]()} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>
                {m["breadcrumb.documentation"]()}
              </DropdownMenuItem>
              <DropdownMenuItem>
                {m["breadcrumb.components"]()}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#ui">
            {m["breadcrumb.userInterface"]()}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{m["breadcrumb.guidePath"]()}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
};

export const CustomSeparatorAndDisabled: Story = {
  render: () => (
    <Breadcrumb label={m["breadcrumb.navigationPath"]()}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#home">{m["common.home"]()}</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink href="#archived" disabled>
            {m["breadcrumb.archivedSection"]()}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>{m["breadcrumb.details"]()}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
};
