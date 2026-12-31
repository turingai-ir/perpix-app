import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowLeftIcon, SparklesIcon } from "@animateicons/react/lucide";
import { Link } from "@perpix/ui/components/link";
import { m } from "../i18n";

function MockRouterLink({
  to,
  ...props
}: ComponentProps<"a"> & { to: string }) {
  return <a {...props} href={`#${to}`} data-router-to={to} />;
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
      options: [
        "default",
        "muted",
        "foreground",
        "destructive",
        "plain",
        "glass",
      ],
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
    children: m["link.viewDocs"](),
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
        {m["link.defaultLink"]()}
      </Link>
      <Link href="#muted" variant="muted">
        {m["link.mutedLink"]()}
      </Link>
      <Link href="#foreground" variant="foreground">
        {m["link.foregroundText"]()}
      </Link>
      <Link href="#destructive" variant="destructive">
        {m["link.destructiveLink"]()}
      </Link>
      <Link href="#plain" variant="plain">
        {m["link.plainLink"]()}
      </Link>
      <Link href="#glass" variant="glass" underline="none">
        <SparklesIcon aria-hidden="true" />
        {m["link.glassLink"]()}
      </Link>
    </div>
  ),
};

export const UnderlineAndSizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-block rounded-card bg-card p-inset shadow-raised">
      <div className="flex flex-wrap items-center gap-block">
        <Link href="#hover" underline="hover">
          {m["link.underlineOnHover"]()}
        </Link>
        <Link href="#always" underline="always">
          {m["link.alwaysUnderlined"]()}
        </Link>
        <Link href="#none" underline="none">
          {m["link.noUnderline"]()}
        </Link>
      </div>
      <div className="flex flex-wrap items-baseline gap-block">
        <Link href="#xs" size="xs">
          {m["link.extraSmallLink"]()}
        </Link>
        <Link href="#sm" size="sm">
          {m["link.smallLink"]()}
        </Link>
        <Link href="#default" size="default">
          {m["link.standardLink"]()}
        </Link>
        <Link href="#lg" size="lg">
          {m["link.largeLink"]()}
        </Link>
      </div>
    </div>
  ),
};

export const ExternalAndRouterComposition: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-block rounded-card bg-card p-inset shadow-raised">
      <div className="text-body text-foreground">
        {m["link.inlineToGetStarted"]()}{" "}
        <Link
          render={<MockRouterLink to="/studio" />}
          underline="always"
          endIcon={
            <ArrowLeftIcon
              className="ltr:rotate-180 rtl:rotate-0"
              aria-hidden="true"
            />
          }
        >
          {m["link.designStudio"]()}
        </Link>{" "}
        {m["link.inlineEnterOr"]()}{" "}
        <Link href="https://perpix.ir" external showExternalIcon>
          {m["link.websiteGuide"]()}
        </Link>{" "}
        {m["link.inlineReadIt"]()}
      </div>
    </div>
  ),
};

export const DisabledState: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-block rounded-card bg-card p-inset shadow-raised">
      <Link href="#disabled-text" disabled>
        {m["link.disabledTextLink"]()}
      </Link>
      <Link href="#disabled-glass" variant="glass" underline="none" disabled>
        {m["link.disabledGlassLink"]()}
      </Link>
    </div>
  ),
};
