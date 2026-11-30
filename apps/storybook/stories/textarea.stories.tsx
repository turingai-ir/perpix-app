import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Textarea } from "@perpix/ui/components/textarea";
import { m } from "../i18n";

const meta = {
  title: "Components/Textarea",
  component: Textarea,
  args: {
    variant: "default",
    size: "default",
    resize: "vertical",
    autoResize: false,
    clearable: false,
    showCount: false,
    error: false,
    disabled: false,
    placeholder: m["textarea.promptPlaceholder"](),
    "aria-label": m["textarea.promptAriaLabel"](),
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "glass"],
    },
    size: {
      control: "inline-radio",
      options: ["sm", "default", "lg"],
    },
    resize: {
      control: "inline-radio",
      options: ["vertical", "none"],
    },
    autoResize: { control: "boolean" },
    clearable: { control: "boolean" },
    showCount: { control: "boolean" },
    error: { control: "boolean" },
    disabled: { control: "boolean" },
    maxLength: { control: "number" },
    helperText: { control: "text" },
    errorText: { control: "text" },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[50vh] w-full max-w-sm flex-col items-center justify-center gap-4 p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Textarea>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

function DefaultDemo() {
  const id = useId();
  return (
    <div className="w-full space-y-1.5">
      <label
        htmlFor={id}
        className="block text-footnote font-medium text-foreground"
      >
        {m["textarea.projectDescriptionLabel"]()}
      </label>
      <Textarea
        id={id}
        placeholder={m["textarea.toneStylePlaceholder"]()}
        helperText={m["textarea.toneHelper"]()}
      />
    </div>
  );
}

export const Default: Story = {
  render: () => <DefaultDemo />,
};

function AutoResizeClearDemo() {
  const id = useId();
  const [text, setText] = useState<string>(m["textarea.sampleCaptionText"]());

  return (
    <div className="w-full space-y-1.5">
      <label
        htmlFor={id}
        className="block text-footnote font-medium text-foreground"
      >
        {m["textarea.smartPromptLabel"]()}
      </label>
      <Textarea
        id={id}
        autoResize
        clearable
        showCount
        maxLength={240}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onClear={() => setText("")}
        placeholder={m["textarea.writePromptPlaceholder"]()}
        helperText={m["textarea.autoGrowHelper"]()}
      />
    </div>
  );
}

export const AutoResizeAndClear: Story = {
  name: m["textarea.autoResizeStory"](),
  render: () => <AutoResizeClearDemo />,
};

function GlassAndSizesDemo() {
  const smId = useId();
  const mdId = useId();
  const lgId = useId();

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="space-y-1.5">
        <label
          htmlFor={smId}
          className="block text-footnote font-medium text-foreground"
        >
          {m["textarea.smallSize"]()}
        </label>
        <Textarea
          id={smId}
          size="sm"
          placeholder={m["textarea.shortNotePlaceholder"]()}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={mdId}
          className="block text-footnote font-medium text-foreground"
        >
          {m["common.percent"]()}
        </label>
        <Textarea
          id={mdId}
          variant="glass"
          placeholder={m["textarea.glassPromptPlaceholder"]()}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={lgId}
          className="block text-footnote font-medium text-foreground"
        >
          {m["textarea.largeSize"]()}
        </label>
        <Textarea
          id={lgId}
          size="lg"
          placeholder={m["textarea.fullScriptPlaceholder"]()}
        />
      </div>
    </div>
  );
}

export const GlassAndSizes: Story = {
  name: m["textarea.glassSizesStory"](),
  render: () => <GlassAndSizesDemo />,
};

function ErrorAndDisabledDemo() {
  const errorId = useId();
  const disabledId = useId();

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="space-y-1.5">
        <label
          htmlFor={errorId}
          className="block text-footnote font-medium text-foreground"
        >
          {m["textarea.captionTextRequired"]()}
        </label>
        <Textarea
          id={errorId}
          error
          showCount
          maxLength={200}
          defaultValue={m["textarea.shortText"]()}
          errorText={m["textarea.minLengthError"]()}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={disabledId}
          className="block text-footnote font-medium text-muted-foreground"
        >
          {m["common.disabledState"]()}
        </label>
        <Textarea
          id={disabledId}
          disabled
          defaultValue={m["textarea.processingReadonly"]()}
        />
      </div>
    </div>
  );
}

export const ErrorAndDisabled: Story = {
  name: m["textarea.errorDisabledStory"](),
  render: () => <ErrorAndDisabledDemo />,
};
