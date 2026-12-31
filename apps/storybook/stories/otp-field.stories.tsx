import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field, FieldError, FieldLabel } from "@perpix/ui/components/field";
import { OtpField } from "@perpix/ui/components/otp-field";

const meta = {
  title: "Components/OtpField",
  component: OtpField,
  args: { length: 6, slotLabel: (position) => `Digit ${position}` },
  decorators: [
    (Story) => (
      <div className="mx-auto flex min-h-[70vh] w-full max-w-sm items-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof OtpField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Field>
      <FieldLabel>Code</FieldLabel>
      <OtpField {...args} />
    </Field>
  ),
};
export const Invalid: Story = {
  render: (args) => (
    <Field invalid>
      <FieldLabel>Code</FieldLabel>
      <OtpField {...args} defaultValue="123456" />
      <FieldError>That code is not right.</FieldError>
    </Field>
  ),
};
