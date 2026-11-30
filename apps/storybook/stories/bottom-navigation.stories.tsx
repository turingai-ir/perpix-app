import { useState, type ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CompassIcon,
  FolderIcon,
  HouseIcon,
  SparkleIcon,
  UserIcon,
} from "@phosphor-icons/react";
import {
  BottomNavigation,
  BottomNavigationItem,
  BottomNavigationList,
} from "@perpix/ui/components/bottom-navigation";
import { m } from "../i18n";

function MockRouterLink({
  to,
  ...props
}: ComponentProps<"a"> & { to: string }) {
  return <a href={`#${to}`} data-router-to={to} {...props} />;
}

const meta = {
  title: "Components/BottomNavigation",
  component: BottomNavigation,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-end justify-center p-inset-lg pb-12">
        <div className="w-full max-w-md">
          <Story />
        </div>
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: "select",
      options: ["glass", "flat", "solid", "docked"],
    },
    size: {
      control: "select",
      options: ["xs", "sm", "default", "lg"],
    },
    position: {
      control: "select",
      options: ["static", "sticky", "fixed"],
    },
    showLabels: {
      control: "select",
      options: ["always", "active", "never"],
    },
    disabled: {
      control: "boolean",
    },
  },
  args: {
    variant: "glass",
    size: "default",
    position: "static",
    showLabels: "always",
    disabled: false,
    label: m["bottomNavigation.mainNavigation"](),
  },
} satisfies Meta<typeof BottomNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function PlaygroundRender(args) {
    const [tab, setTab] = useState("home");

    return (
      <BottomNavigation {...args} value={tab} onValueChange={setTab}>
        <BottomNavigationList>
          <BottomNavigationItem
            value="home"
            label={m["common.home"]()}
            icon={<HouseIcon aria-hidden="true" />}
            activeIcon={<HouseIcon weight="fill" aria-hidden="true" />}
          />
          <BottomNavigationItem
            value="studio"
            label={m["common.studio"]()}
            dot
            icon={<SparkleIcon aria-hidden="true" />}
            activeIcon={<SparkleIcon weight="fill" aria-hidden="true" />}
          />
          <BottomNavigationItem
            value="projects"
            label={m["common.projects"]()}
            badge={m["bottomNavigation.badgeCount"]()}
            icon={<FolderIcon aria-hidden="true" />}
            activeIcon={<FolderIcon weight="fill" aria-hidden="true" />}
          />
          <BottomNavigationItem
            value="account"
            label={m["common.account"]()}
            icon={<UserIcon aria-hidden="true" />}
            activeIcon={<UserIcon weight="fill" aria-hidden="true" />}
          />
        </BottomNavigationList>
      </BottomNavigation>
    );
  },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col gap-block">
      {(["glass", "flat", "solid", "docked"] as const).map((variant) => (
        <div key={variant} className="flex flex-col gap-1.5">
          <span className="text-caption text-muted-foreground">{variant}</span>
          <BottomNavigation
            variant={variant}
            defaultValue="home"
            label={m["bottomNavigation.navigationVariant"]({ variant })}
          >
            <BottomNavigationList>
              <BottomNavigationItem
                value="home"
                label={m["common.home"]()}
                icon={<HouseIcon aria-hidden="true" />}
                activeIcon={<HouseIcon weight="fill" aria-hidden="true" />}
              />
              <BottomNavigationItem
                value="explore"
                label={m["bottomNavigation.explore"]()}
                icon={<CompassIcon aria-hidden="true" />}
                activeIcon={<CompassIcon weight="fill" aria-hidden="true" />}
              />
              <BottomNavigationItem
                value="projects"
                label={m["common.projects"]()}
                icon={<FolderIcon aria-hidden="true" />}
                activeIcon={<FolderIcon weight="fill" aria-hidden="true" />}
              />
              <BottomNavigationItem
                value="account"
                label={m["common.account"]()}
                icon={<UserIcon aria-hidden="true" />}
                activeIcon={<UserIcon weight="fill" aria-hidden="true" />}
              />
            </BottomNavigationList>
          </BottomNavigation>
        </div>
      ))}
    </div>
  ),
};

export const AllSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-block">
      {(["xs", "sm", "default", "lg"] as const).map((size) => (
        <div key={size} className="flex flex-col gap-1.5">
          <span className="text-caption text-muted-foreground">
            size=&quot;{size}&quot;
          </span>
          <BottomNavigation
            size={size}
            defaultValue="home"
            label={m["bottomNavigation.navigationSize"]({ size })}
          >
            <BottomNavigationList>
              <BottomNavigationItem
                value="home"
                label={m["common.home"]()}
                icon={<HouseIcon aria-hidden="true" />}
                activeIcon={<HouseIcon weight="fill" aria-hidden="true" />}
              />
              <BottomNavigationItem
                value="studio"
                label={m["common.studio"]()}
                icon={<SparkleIcon aria-hidden="true" />}
                activeIcon={<SparkleIcon weight="fill" aria-hidden="true" />}
              />
              <BottomNavigationItem
                value="projects"
                label={m["common.projects"]()}
                icon={<FolderIcon aria-hidden="true" />}
                activeIcon={<FolderIcon weight="fill" aria-hidden="true" />}
              />
              <BottomNavigationItem
                value="account"
                label={m["common.account"]()}
                icon={<UserIcon aria-hidden="true" />}
                activeIcon={<UserIcon weight="fill" aria-hidden="true" />}
              />
            </BottomNavigationList>
          </BottomNavigation>
        </div>
      ))}
    </div>
  ),
};

export const LabelModes: Story = {
  render: () => (
    <div className="flex flex-col gap-block">
      {(["always", "active", "never"] as const).map((mode) => (
        <div key={mode} className="flex flex-col gap-1.5">
          <span className="text-caption text-muted-foreground">
            showLabels=&quot;{mode}&quot;
          </span>
          <BottomNavigation
            showLabels={mode}
            defaultValue="studio"
            label={m["bottomNavigation.navigationMode"]({ mode })}
          >
            <BottomNavigationList>
              <BottomNavigationItem
                value="home"
                label={m["common.home"]()}
                aria-label={m["common.home"]()}
                icon={<HouseIcon aria-hidden="true" />}
                activeIcon={<HouseIcon weight="fill" aria-hidden="true" />}
              />
              <BottomNavigationItem
                value="studio"
                label={m["common.studio"]()}
                aria-label={m["common.studio"]()}
                icon={<SparkleIcon aria-hidden="true" />}
                activeIcon={<SparkleIcon weight="fill" aria-hidden="true" />}
              />
              <BottomNavigationItem
                value="projects"
                label={m["common.projects"]()}
                aria-label={m["common.projects"]()}
                icon={<FolderIcon aria-hidden="true" />}
                activeIcon={<FolderIcon weight="fill" aria-hidden="true" />}
              />
            </BottomNavigationList>
          </BottomNavigation>
        </div>
      ))}
    </div>
  ),
};

export const RouterCompositionAndDisabled: Story = {
  render: () => (
    <BottomNavigation label={m["bottomNavigation.routerNavigation"]()}>
      <BottomNavigationList>
        <BottomNavigationItem
          render={<MockRouterLink to="/" />}
          active
          label={m["common.home"]()}
          icon={<HouseIcon aria-hidden="true" />}
          activeIcon={<HouseIcon weight="fill" aria-hidden="true" />}
        />
        <BottomNavigationItem
          render={<MockRouterLink to="/studio" />}
          label={m["common.studio"]()}
          icon={<SparkleIcon aria-hidden="true" />}
        />
        <BottomNavigationItem
          disabled
          label={m["bottomNavigation.comingSoon"]()}
          icon={<FolderIcon aria-hidden="true" />}
        />
      </BottomNavigationList>
    </BottomNavigation>
  ),
};
