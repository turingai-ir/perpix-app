import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "@perpix/ui/components/checkbox";
import { Card } from "@perpix/ui/components/card";
import { m } from "../i18n";

const meta = {
  title: "Components/Checkbox",
  component: Checkbox,
  args: {
    variant: "default",
    size: "default",
    disabled: false,
    error: false,
    indeterminate: false,
    defaultChecked: true,
    "aria-label": m["checkbox.selectOption"](),
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "glass"],
    },
    size: {
      control: "inline-radio",
      options: ["sm", "default"],
    },
    disabled: { control: "boolean" },
    error: { control: "boolean" },
    indeterminate: { control: "boolean" },
    defaultChecked: { control: "boolean" },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-6 p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Checkbox>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

function CheckboxDemo() {
  const id = useId();
  const [checked, setChecked] = useState(true);

  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-3 select-none"
    >
      <Checkbox id={id} checked={checked} onCheckedChange={setChecked} />
      <span className="text-body font-medium text-foreground">
        {m["checkbox.activeWordColorEffect"]()}
      </span>
    </label>
  );
}

export const Default: Story = {
  render: () => <CheckboxDemo />,
};

function LayerSelectionTree() {
  const [layers, setLayers] = useState([
    { id: "1", label: m["checkbox.mainTitleSubtitle"](), checked: true },
    { id: "2", label: m["checkbox.textEntryAnimation"](), checked: false },
    { id: "3", label: m["checkbox.wordHighlightEffect"](), checked: true },
  ]);

  const allChecked = layers.every((l) => l.checked);
  const someChecked = layers.some((l) => l.checked);
  const isIndeterminate = someChecked && !allChecked;

  const handleToggleAll = () => {
    const nextState = !allChecked;
    setLayers((prev) => prev.map((l) => ({ ...l, checked: nextState })));
  };

  const handleToggleLayer = (id: string) => {
    setLayers((prev) =>
      prev.map((l) => (l.id === id ? { ...l, checked: !l.checked } : l)),
    );
  };

  return (
    <Card
      variant="glass"
      className="flex w-full max-w-xs flex-col gap-group rounded-panel p-inset"
    >
      <label className="flex cursor-pointer items-center gap-3 border-b border-glass-edge-light pb-2 text-body font-semibold text-foreground select-none">
        <Checkbox
          checked={allChecked}
          indeterminate={isIndeterminate}
          onCheckedChange={handleToggleAll}
        />
        <span>{m["checkbox.selectAllLayers"]()}</span>
      </label>
      <div className="flex flex-col gap-2.5 ps-6">
        {layers.map((layer) => (
          <label
            key={layer.id}
            className="flex cursor-pointer items-center gap-2.5 text-footnote text-muted-foreground select-none hover:text-foreground"
          >
            <Checkbox
              checked={layer.checked}
              onCheckedChange={() => handleToggleLayer(layer.id)}
            />
            <span>{layer.label}</span>
          </label>
        ))}
      </div>
    </Card>
  );
}

export const TriStateIndeterminate: Story = {
  name: m["checkbox.triState"](),
  render: () => <LayerSelectionTree />,
};

function ErrorCheckboxDemo() {
  const id = useId();
  const errorId = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-3 select-none"
      >
        <Checkbox id={id} error aria-describedby={errorId} />
        <span className="text-body font-medium text-destructive">
          {m["checkbox.acceptTerms"]()}
        </span>
      </label>
      <span id={errorId} className="ps-8 text-caption text-destructive">
        {m["checkbox.termsRequired"]()}
      </span>
    </div>
  );
}

export const WithError: Story = {
  name: m["common.validationError"](),
  render: () => <ErrorCheckboxDemo />,
};

export const States: Story = {
  name: m["checkbox.statesAndSizes"](),
  render: () => (
    <div className="flex flex-col gap-section">
      <div className="flex flex-wrap items-center gap-6">
        <Checkbox defaultChecked aria-label={m["common.selected"]()} />
        <Checkbox aria-label={m["checkbox.unselected"]()} />
        <Checkbox indeterminate aria-label={m["checkbox.indeterminate"]()} />
        <Checkbox
          disabled
          defaultChecked
          aria-label={m["checkbox.disabledChecked"]()}
        />
        <Checkbox disabled aria-label={m["checkbox.disabledUnchecked"]()} />
        <Checkbox error aria-label={m["checkbox.hasError"]()} />
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <Checkbox
          size="sm"
          defaultChecked
          aria-label={m["checkbox.smallChecked"]()}
        />
        <Checkbox size="sm" aria-label={m["checkbox.smallUnchecked"]()} />
        <Checkbox variant="glass" aria-label={m["checkbox.glassUnchecked"]()} />
        <Checkbox
          variant="glass"
          defaultChecked
          aria-label={m["checkbox.glassChecked"]()}
        />
      </div>
    </div>
  ),
};
