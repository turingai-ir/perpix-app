import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  EnvelopeSimpleIcon,
  MagnifyingGlassIcon,
  SparkleIcon,
} from "@phosphor-icons/react";
import { Input } from "@perpix/ui/components/input";

const meta = {
  title: "Components/Input",
  component: Input,
  args: {
    variant: "default",
    type: "text",
    placeholder: "عنوان پروژه ویدیو...",
    disabled: false,
    error: false,
    clearable: false,
    showPasswordToggle: true,
    "aria-label": "عنوان پروژه ویدیو",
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
        عنوان پروژه
      </label>
      <Input id={id} placeholder="عنوان پروژه ویدیو..." />
    </div>
  );
}

export const Default: Story = {
  render: () => <DefaultDemo />,
};

function SearchInputDemo() {
  const id = useId();
  const [query, setQuery] = useState("تولید زیرنویس خودکار هوش مصنوعی");
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-footnote font-medium text-foreground"
      >
        جستجو در پروژه‌ها
      </label>
      <Input
        id={id}
        startIcon={<MagnifyingGlassIcon size={18} aria-hidden="true" />}
        clearable
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onClear={() => setQuery("")}
        placeholder="جستجو در محتوا..."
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
          ایمیل
        </label>
        <Input
          id={emailId}
          startIcon={<EnvelopeSimpleIcon size={18} aria-hidden="true" />}
          type="email"
          placeholder="ایمیل شما جهت دریافت ویدیو..."
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={promptId}
          className="block text-footnote font-medium text-foreground"
        >
          پرامپت استایل
        </label>
        <Input
          id={promptId}
          variant="glass"
          startIcon={
            <SparkleIcon size={18} aria-hidden="true" className="text-primary" />
          }
          endIcon={
            <span className="text-caption font-semibold text-primary">
              AI Pro
            </span>
          }
          placeholder="پرامپت استایل زیرنویس..."
        />
      </div>
    </div>
  );
}

export const BuiltInIconsAndClear: Story = {
  name: "آیکون‌های درونی و دکمه پاک‌کردن (Icons & Clear)",
  render: () => <IconsAndClearDemo />,
};

function DisabledDemo() {
  const id = useId();
  return (
    <div className="w-full space-y-1.5">
      <label
        htmlFor={id}
        className="block text-footnote font-medium text-muted-foreground"
      >
        وضعیت پردازش
      </label>
      <Input
        id={id}
        disabled
        startIcon={<MagnifyingGlassIcon size={18} aria-hidden="true" />}
        defaultValue="پردازش در حال انجام است..."
      />
    </div>
  );
}

export const Disabled: Story = {
  name: "حالت غیرفعال (Disabled)",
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
          رمز عبور جدید
        </label>
        <Input
          id={newPassId}
          type="password"
          placeholder="رمز عبور خود را وارد کنید..."
          helperText="حداقل شامل ۸ کاراکتر و یک عدد باشد."
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={filledPassId}
          className="block text-footnote font-medium text-foreground"
        >
          رمز عبور فعلی
        </label>
        <Input
          id={filledPassId}
          type="password"
          defaultValue="MySecretPassword123"
          placeholder="رمز عبور..."
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={errorPassId}
          className="block text-footnote font-medium text-foreground"
        >
          تکرار رمز عبور
        </label>
        <Input
          id={errorPassId}
          error
          type="password"
          defaultValue="123"
          errorText="رمز عبور بسیار کوتاه است."
        />
      </div>
    </div>
  );
}

export const PasswordAndHelperText: Story = {
  name: "رمز عبور و راهنما (Password Toggle & Helper Text)",
  render: () => <PasswordAndHelperDemo />,
};
