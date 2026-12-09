import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArrowLeftIcon,
  CheckIcon,
  PlayIcon,
  PlusIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  TrashIcon,
} from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { m } from "../i18n";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: m["button.glassButton"]() },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "glass",
        "tinted",
        "brand",
        "success",
        "destructive",
        "outline",
        "subtle",
        "plain",
      ],
    },
    shape: {
      control: "inline-radio",
      options: ["rounded", "pill"],
    },
    size: {
      control: "select",
      options: [
        "xs",
        "sm",
        "default",
        "lg",
        "xl",
        "icon-xs",
        "icon-sm",
        "icon",
        "icon-lg",
        "icon-xl",
      ],
    },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-section p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Button>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllVariants: Story = {
  name: m["common.allVariants"](),
  render: () => (
    <div className="flex flex-col items-center gap-section">
      <div className="flex flex-wrap items-center justify-center gap-group">
        <Button variant="brand">
          <SparklesIcon aria-hidden="true" />
          {m["button.startProjectBrand"]()}
        </Button>
        <Button variant="tinted">
          <SparklesIcon aria-hidden="true" />
          {m["button.continueTinted"]()}
        </Button>
        <Button variant="glass">{m["button.saveChangesGlass"]()}</Button>
        <Button variant="outline">{m["button.crystalOutline"]()}</Button>
        <Button variant="subtle">{m["button.mattSubtle"]()}</Button>
        <Button variant="success">
          <CheckIcon aria-hidden="true" />
          {m["button.successConfirm"]()}
        </Button>
        <Button variant="destructive">
          <TrashIcon aria-hidden="true" />
          {m["button.deleteDestructive"]()}
        </Button>
        <Button variant="plain">
          {m["button.continuePlain"]()}
          <ArrowLeftIcon aria-hidden="true" className="rtl:rotate-180" />
        </Button>
      </div>
    </div>
  ),
};

export const ShapesAndPills: Story = {
  name: m["button.shapesAndPills"](),
  render: () => (
    <div className="flex flex-col items-center gap-section">
      <div className="flex flex-col items-center gap-group">
        <span className="text-footnote text-muted-foreground">
          {m["button.roundedControl"]()}
        </span>
        <div className="flex flex-wrap items-center gap-group">
          <Button variant="brand">{m["button.standardButton"]()}</Button>
          <Button variant="tinted">{m["button.tintedButton"]()}</Button>
          <Button variant="glass">{m["button.glassButtonShort"]()}</Button>
          <Button variant="glass" size="icon" aria-label={m["common.add"]()}>
            <PlusIcon aria-hidden="true" />
          </Button>
        </div>
      </div>
      <div className="flex flex-col items-center gap-group">
        <span className="text-footnote text-muted-foreground">
          {m["button.pillCapsule"]()}
        </span>
        <div className="flex flex-wrap items-center gap-group">
          <Button variant="brand" shape="pill">
            <SparklesIcon aria-hidden="true" />
            {m["button.smartGenerate"]()}
          </Button>
          <Button variant="tinted" shape="pill">
            {m["button.continueEditing"]()}
          </Button>
          <Button variant="glass" shape="pill">
            {m["common.preview"]()}
          </Button>
          <Button
            variant="glass"
            shape="pill"
            size="icon"
            aria-label={m["button.play"]()}
          >
            <PlayIcon aria-hidden="true" />
          </Button>
          <Button
            variant="brand"
            shape="pill"
            size="icon"
            aria-label={m["common.settings"]()}
          >
            <SlidersHorizontalIcon aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  ),
};

export const SizesScale: Story = {
  name: m["button.sizesScale"](),
  render: () => (
    <div className="flex flex-col items-center gap-section">
      <div className="flex flex-wrap items-center justify-center gap-group">
        <Button size="xs" variant="tinted">
          {m["button.sizeXs"]()}
        </Button>
        <Button size="sm" variant="glass">
          {m["button.sizeSm"]()}
        </Button>
        <Button size="default" variant="glass">
          {m["button.sizeDefault"]()}
        </Button>
        <Button size="lg" variant="glass">
          {m["button.sizeLg"]()}
        </Button>
        <Button size="xl" variant="brand">
          <SparklesIcon aria-hidden="true" />
          {m["button.sizeXl"]()}
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-group">
        <Button
          size="icon-xs"
          variant="glass"
          aria-label={m["button.iconXs"]()}
        >
          <PlusIcon aria-hidden="true" />
        </Button>
        <Button
          size="icon-sm"
          variant="glass"
          aria-label={m["button.iconSm"]()}
        >
          <PlusIcon aria-hidden="true" />
        </Button>
        <Button
          size="icon"
          variant="glass"
          aria-label={m["button.iconDefault"]()}
        >
          <PlusIcon aria-hidden="true" />
        </Button>
        <Button
          size="icon-lg"
          variant="glass"
          aria-label={m["button.iconLg"]()}
        >
          <PlusIcon aria-hidden="true" />
        </Button>
        <Button
          size="icon-xl"
          variant="brand"
          shape="pill"
          aria-label={m["button.iconXl"]()}
        >
          <PlayIcon aria-hidden="true" />
        </Button>
      </div>
    </div>
  ),
};

export const LoadingStates: Story = {
  name: m["button.loadingState"](),
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-group">
      <Button
        variant="brand"
        loading
        loadingText={m["button.preparingModel"]()}
      >
        {m["button.startVideoGeneration"]()}
      </Button>
      <Button variant="tinted" loading loadingText={m["button.saving"]()}>
        {m["button.saveChanges"]()}
      </Button>
      <Button variant="glass" loading>
        {m["button.aiProcessing"]()}
      </Button>
      <Button
        variant="destructive"
        loading
        loadingText={m["button.clearing"]()}
      >
        {m["common.deleteProject"]()}
      </Button>
      <Button
        variant="glass"
        size="icon"
        loading
        aria-label={m["common.loading"]()}
      />
      <Button
        variant="brand"
        shape="pill"
        size="icon"
        loading
        aria-label={m["common.loading"]()}
      />
    </div>
  ),
};

export const DisabledStates: Story = {
  name: m["button.disabledState"](),
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-group">
      <Button variant="brand" disabled>
        {m["button.startProjectBrand"]()}
      </Button>
      <Button variant="tinted" disabled>
        {m["button.continueTinted"]()}
      </Button>
      <Button variant="glass" disabled>
        {m["button.saveGlass"]()}
      </Button>
      <Button variant="outline" disabled>
        {m["button.crystalOutline"]()}
      </Button>
      <Button variant="subtle" disabled>
        {m["button.mattSubtle"]()}
      </Button>
      <Button variant="success" disabled>
        {m["button.successConfirm"]()}
      </Button>
      <Button variant="destructive" disabled>
        {m["button.deleteDestructive"]()}
      </Button>
      <Button variant="plain" disabled>
        {m["button.cancelPlain"]()}
      </Button>
    </div>
  ),
};
