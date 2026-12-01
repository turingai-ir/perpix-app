import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  EnvelopeSimpleIcon,
  MagnifyingGlassIcon,
  SparkleIcon,
} from "@phosphor-icons/react";
import { Input } from "@perpix/ui/components/input";
import { m } from "../i18n";

const meta = {
  title: "Components/Input",
  component: Input,
  args: {
    variant: "default",
    type: "text",
    placeholder: m["input.projectTitlePlaceholder"](),
    disabled: false,
    error: false,
    clearable: false,
    showPasswordToggle: true,
    "aria-label": m["input.projectTitleAriaLabel"](),
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "glass"],
    },
    type: {
      control: "select",
      options: ["text", "email", "password", "search"],
    },
    disabled: { control: "boolean" },
    error: { control: "boolean" },
    clearable: { control: "boolean" },
    showPasswordToggle: { control: "boolean" },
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
} satisfies Meta<typeof Input>;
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
        {m["common.projectTitle"]()}
      </label>
      <Input id={id} placeholder={m["input.projectTitlePlaceholder"]()} />
    </div>
  );
}

export const Default: Story = {
  render: () => <DefaultDemo />,
};

function SearchInputDemo() {
  const id = useId();
  const [query, setQuery] = useState<string>(m["input.sampleSearchQuery"]());
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-footnote font-medium text-foreground"
      >
        {m["input.searchProjects"]()}
      </label>
      <Input
        id={id}
        startIcon={<MagnifyingGlassIcon size={18} aria-hidden="true" />}
        clearable
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onClear={() => setQuery("")}
        placeholder={m["input.searchContentPlaceholder"]()}
      />
    </div>
  );
}

function IconsAndClearDemo() {
  const emailId = useId();
  const promptId = useId();

  return (
    <div className="w-full space-y-4">
      <SearchInputDemo />

      <div className="space-y-1.5">
        <label
          htmlFor={emailId}
          className="block text-footnote font-medium text-foreground"
        >
          {m["input.email"]()}
        </label>
        <Input
          id={emailId}
          startIcon={<EnvelopeSimpleIcon size={18} aria-hidden="true" />}
          type="email"
          placeholder={m["input.emailPlaceholder"]()}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={promptId}
          className="block text-footnote font-medium text-foreground"
        >
          {m["input.stylePrompt"]()}
        </label>
        <Input
          id={promptId}
          variant="glass"
          startIcon={
            <SparkleIcon
              size={18}
              aria-hidden="true"
              className="text-primary"
            />
          }
          endIcon={
            <span className="text-caption font-semibold text-primary">
              AI Pro
            </span>
          }
          placeholder={m["input.stylePromptPlaceholder"]()}
        />
      </div>
    </div>
  );
}

export const BuiltInIconsAndClear: Story = {
  name: m["input.iconsAndClearStory"](),
  render: () => <IconsAndClearDemo />,
};

function TextPrefixDemo() {
  const domainId = useId();
  const priceId = useId();
  return (
    <div className="w-full space-y-4">
      <Input
        id={domainId}
        label={m["input.textPrefixDomain"]()}
        startIcon="https://"
        placeholder="perpix.app"
      />
      <Input
        id={priceId}
        label={m["input.textPrefixPrice"]()}
        startIcon="تومان"
        inputMode="numeric"
        placeholder="۱۲۰٬۰۰۰"
      />
    </div>
  );
}

export const TextPrefix: Story = {
  name: m["input.textPrefixStory"](),
  render: () => <TextPrefixDemo />,
};

function DisabledDemo() {
  const id = useId();
  return (
    <div className="w-full space-y-1.5">
      <label
        htmlFor={id}
        className="block text-footnote font-medium text-muted-foreground"
      >
        {m["input.processingStatus"]()}
      </label>
      <Input
        id={id}
        disabled
        startIcon={<MagnifyingGlassIcon size={18} aria-hidden="true" />}
        defaultValue={m["input.processingInProgress"]()}
      />
    </div>
  );
}

export const Disabled: Story = {
  name: m["common.disabledState"](),
  render: () => <DisabledDemo />,
};

function PasswordAndHelperDemo() {
  const newPassId = useId();
  const filledPassId = useId();
  const errorPassId = useId();

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="space-y-1.5">
        <label
          htmlFor={newPassId}
          className="block text-footnote font-medium text-foreground"
        >
          {m["input.newPassword"]()}
        </label>
        <Input
          id={newPassId}
          type="password"
          placeholder={m["input.enterPasswordPlaceholder"]()}
          helperText={m["input.passwordRequirementsHint"]()}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={filledPassId}
          className="block text-footnote font-medium text-foreground"
        >
          {m["input.currentPassword"]()}
        </label>
        <Input
          id={filledPassId}
          type="password"
          defaultValue="MySecretPassword123"
          placeholder={m["input.passwordPlaceholder"]()}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={errorPassId}
          className="block text-footnote font-medium text-foreground"
        >
          {m["input.repeatPassword"]()}
        </label>
        <Input
          id={errorPassId}
          error
          type="password"
          defaultValue="123"
          errorText={m["input.passwordTooShort"]()}
        />
      </div>
    </div>
  );
}

export const PasswordAndHelperText: Story = {
  name: m["input.passwordToggleStory"](),
  render: () => <PasswordAndHelperDemo />,
};
