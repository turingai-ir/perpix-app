import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@perpix/ui/components/field";
import { Input } from "@perpix/ui/components/input";
import { Switch } from "@perpix/ui/components/switch";
import { Textarea } from "@perpix/ui/components/textarea";

const meta = {
  title: "Components/Field",
  component: Field,
  decorators: [
    (Story) => (
      <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Field {...args}>
      <FieldLabel>عدد شروع</FieldLabel>
      <Input inputMode="numeric" />
      <FieldDescription>با عدد یکسان، نتیجه شبیه‌تر می‌شه.</FieldDescription>
    </Field>
  ),
};

export const Invalid: Story = {
  render: (args) => (
    <Field {...args} invalid>
      <FieldLabel>چی نمی‌خوای؟</FieldLabel>
      <FieldControl render={<Textarea rows={3} />} />
      <FieldError>کمتر از ۵۰۰ حرف بنویس.</FieldError>
    </Field>
  ),
};

export const WithSwitch: Story = {
  render: (args) => (
    <Field {...args} className="flex-row items-center justify-between">
      <FieldLabel>صدا هم بسازه</FieldLabel>
      <Switch />
    </Field>
  ),
};

export const Disabled: Story = { ...Default, args: { disabled: true } };
