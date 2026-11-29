import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Textarea } from "@perpix/ui/components/textarea";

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
    placeholder: "پرامپت یا متن زیرنویس را اینجا بنویسید...",
    "aria-label": "متن پرامپت",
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
        توضیحات پروژه ویدیو
      </label>
      <Textarea
        id={id}
        placeholder="توضیح کوتاهی درباره لحن و سبک زیرنویس بنویسید..."
        helperText="مدل هوش مصنوعی بر اساس این توضیحات لحن ترجمه را تنظیم می‌کند."
      />
    </div>
  );
}

export const Default: Story = {
  render: () => <DefaultDemo />,
};

function AutoResizeClearDemo() {
  const id = useId();
  const [text, setText] = useState(
    "تولید زیرنویس پویا با هایلایت کلمه به کلمه و فونت وزیرمتن",
  );

  return (
    <div className="w-full space-y-1.5">
      <label
        htmlFor={id}
        className="block text-footnote font-medium text-foreground"
      >
        پرامپت هوشمند (رشد خودکار، دکمه پاک‌کردن و شمارنده)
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
        placeholder="پرامپت خود را بنویسید..."
        helperText="با تایپ متن بیشتر، ارتفاع به‌صورت خودکار افزایش می‌یابد."
      />
    </div>
  );
}

export const AutoResizeAndClear: Story = {
  name: "رشد خودکار و پاک‌کردن (Auto-Resize & Clearable)",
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
          سایز کوچک (sm)
        </label>
        <Textarea id={smId} size="sm" placeholder="یادداشت کوتاه..." />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={mdId}
          className="block text-footnote font-medium text-foreground"
        >
          متریال شیشه‌ای (Glass)
        </label>
        <Textarea
          id={mdId}
          variant="glass"
          placeholder="پرامپت روی پنل شیشه‌ای..."
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={lgId}
          className="block text-footnote font-medium text-foreground"
        >
          سایز بزرگ (lg)
        </label>
        <Textarea id={lgId} size="lg" placeholder="متن کامل سناریو..." />
      </div>
    </div>
  );
}

export const GlassAndSizes: Story = {
  name: "متریال‌ها و سایزها (Glass & Sizes)",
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
          متن زیرنویس (الزامی)
        </label>
        <Textarea
          id={errorId}
          error
          showCount
          maxLength={200}
          defaultValue="متن کوتاه"
          errorText="لطفاً حداقل ۲۰ کاراکتر وارد کنید."
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={disabledId}
          className="block text-footnote font-medium text-muted-foreground"
        >
          حالت غیرفعال (Disabled)
        </label>
        <Textarea
          id={disabledId}
          disabled
          defaultValue="این بخش در حال پردازش خودکار است و امکان ویرایش ندارد."
        />
      </div>
    </div>
  );
}

export const ErrorAndDisabled: Story = {
  name: "خطا و غیرفعال (Error & Disabled)",
  render: () => <ErrorAndDisabledDemo />,
};
