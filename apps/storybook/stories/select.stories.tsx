import { useId } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@perpix/ui/components/select";

const meta = {
  title: "Components/Select",
  component: SelectTrigger,
  args: {
    variant: "default",
    error: false,
    disabled: false,
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "glass"],
    },
    error: {
      control: "boolean",
    },
    disabled: {
      control: "boolean",
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[50vh] w-full max-w-sm flex-col items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SelectTrigger>;
export default meta;

type Story = StoryObj<typeof meta>;

function PlaygroundDemo(args: {
  variant?: "default" | "glass" | null;
  error?: boolean;
  disabled?: boolean;
}) {
  const triggerId = useId();
  return (
    <div className="w-full space-y-1.5">
      <label
        htmlFor={triggerId}
        className="block text-footnote font-medium text-foreground"
      >
        فونت زیرنویس
      </label>
      <Select defaultValue="vazir" disabled={args.disabled}>
        <SelectTrigger
          id={triggerId}
          variant={args.variant}
          error={args.error}
        >
          <SelectValue placeholder="انتخاب فونت..." />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>فونت‌های استاندارد فارسی</SelectLabel>
            <SelectItem value="vazir">وزیرمتن (Vazirmatn)</SelectItem>
            <SelectItem value="sahel">ساحل (Sahel)</SelectItem>
            <SelectItem value="shabnam">شبنم (Shabnam)</SelectItem>
            <SelectItem value="samim">صمیم (Samim)</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

export const Playground: Story = {
  render: (args) => (
    <PlaygroundDemo
      variant={args.variant}
      error={args.error}
      disabled={args.disabled}
    />
  ),
};

function DefaultDemo() {
  const triggerId = useId();
  return (
    <div className="w-full space-y-1.5">
      <label
        htmlFor={triggerId}
        className="block text-footnote font-medium text-foreground"
      >
        انتخاب فونت
      </label>
      <Select defaultValue="vazir">
        <SelectTrigger id={triggerId}>
          <SelectValue placeholder="انتخاب فونت..." />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>فونت‌های استاندارد فارسی</SelectLabel>
            <SelectItem value="vazir">وزیرمتن (Vazirmatn)</SelectItem>
            <SelectItem value="sahel">ساحل (Sahel)</SelectItem>
            <SelectItem value="shabnam">شبنم (Shabnam)</SelectItem>
            <SelectItem value="samim">صمیم (Samim)</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

export const Default: Story = {
  render: () => <DefaultDemo />,
};

function LongCategorizedDemo() {
  const triggerId = useId();
  return (
    <div className="w-full space-y-2">
      <label
        htmlFor={triggerId}
        className="block text-caption font-medium text-muted-foreground"
      >
        انتخاب فونت و مدل هوش مصنوعی (لیست دسته‌بندی‌شده)
      </label>
      <Select defaultValue="vazir-bold">
        <SelectTrigger id={triggerId}>
          <SelectValue placeholder="انتخاب از میان گزینه‌ها..." />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>فونت‌های فارسی (Vazirmatn Family)</SelectLabel>
            <SelectItem value="vazir-light">وزیرمتن نازک (Light 300)</SelectItem>
            <SelectItem value="vazir-regular">
              وزیرمتن معمولی (Regular 400)
            </SelectItem>
            <SelectItem value="vazir-medium">
              وزیرمتن متوسط (Medium 500)
            </SelectItem>
            <SelectItem value="vazir-bold">وزیرمتن پررنگ (Bold 700)</SelectItem>
            <SelectItem value="vazir-black">
              وزیرمتن ضخیم (Black 900)
            </SelectItem>
          </SelectGroup>

          <SelectSeparator />

          <SelectGroup>
            <SelectLabel>فونت‌های مکمل فارسی</SelectLabel>
            <SelectItem value="sahel-bold">ساحل بولد (Sahel Bold)</SelectItem>
            <SelectItem value="shabnam-bold">
              شبنم تیتر (Shabnam Bold)
            </SelectItem>
            <SelectItem value="samim-regular">صمیم ساده (Samim)</SelectItem>
            <SelectItem value="parastoo">پرستو نمایشی (Parastoo)</SelectItem>
            <SelectItem value="yekan-bakh">یکان‌بخ مدرن (Yekan Bakh)</SelectItem>
          </SelectGroup>

          <SelectSeparator />

          <SelectGroup>
            <SelectLabel>فونت‌های انگلیسی تیک‌تاک (Latin Display)</SelectLabel>
            <SelectItem value="inter-black">
              Inter Black (TikTok Style)
            </SelectItem>
            <SelectItem value="montserrat-extrabold">
              Montserrat Extra Bold
            </SelectItem>
            <SelectItem value="bebas-neue">
              Bebas Neue (Viral Reels)
            </SelectItem>
            <SelectItem value="anton">Anton Compact</SelectItem>
            <SelectItem value="poppins-bold">Poppins Rounded</SelectItem>
          </SelectGroup>

          <SelectSeparator />

          <SelectGroup>
            <SelectLabel>مدل‌های پردازش تبدیل صوت به متن (ASR)</SelectLabel>
            <SelectItem value="whisper-large-v3">
              Whisper Large v3 (دقت حداکثری)
            </SelectItem>
            <SelectItem value="whisper-turbo">
              Whisper Turbo (سرعت فوق‌سریع)
            </SelectItem>
            <SelectItem value="perpix-fast">PerPix Neural Engine v2</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

export const LongCategorizedList: Story = {
  name: "لیست دسته‌بندی‌شده و اسکرول‌خور (Categorized List)",
  render: () => <LongCategorizedDemo />,
};

function ErrorDemo() {
  const triggerId = useId();
  const errorId = useId();
  return (
    <div className="w-full space-y-1.5">
      <label
        htmlFor={triggerId}
        className="block text-footnote font-medium text-foreground"
      >
        قالب زیرنویس
      </label>
      <Select>
        <SelectTrigger id={triggerId} error aria-describedby={errorId}>
          <SelectValue placeholder="یک استایل انتخاب کنید..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="pop">پاپ‌آپ کلمات</SelectItem>
          <SelectItem value="karaoke">کارائوکه رنگی</SelectItem>
          <SelectItem value="minimal">مینیمال شیشه‌ای</SelectItem>
        </SelectContent>
      </Select>
      <p id={errorId} className="text-caption font-medium text-destructive">
        لطفاً برای ادامه استخراج ویدیو، یک قالب زیرنویس معتبر انتخاب کنید.
      </p>
    </div>
  );
}

export const WithError: Story = {
  name: "حالت خطا (Validation Error)",
  render: () => <ErrorDemo />,
};

function DisabledAndEmptyDemo() {
  const disabledId = useId();
  const partialId = useId();
  const emptyId = useId();

  return (
    <div className="flex w-full flex-col gap-section">
      <div className="space-y-1.5">
        <label
          htmlFor={disabledId}
          className="block text-footnote font-medium text-muted-foreground"
        >
          انتخاب غیرفعال (Disabled)
        </label>
        <Select defaultValue="auto" disabled>
          <SelectTrigger id={disabledId}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="auto">تشخیص خودکار زبان</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={partialId}
          className="block text-footnote font-medium text-foreground"
        >
          شامل گزینه قفل‌شده (Disabled Item)
        </label>
        <Select defaultValue="1080p">
          <SelectTrigger id={partialId} variant="glass">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="720p">کیفیت ۷۲۰p</SelectItem>
            <SelectItem value="1080p">کیفیت ۱۰۸۰p</SelectItem>
            <SelectItem value="4k" disabled>
              کیفیت ۴K (نیازمند اشتراک حرفه‌ای)
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={emptyId}
          className="block text-footnote font-medium text-foreground"
        >
          حالت بدون گزینه (Empty State)
        </label>
        <Select>
          <SelectTrigger id={emptyId}>
            <SelectValue placeholder="موردی یافت نشد..." />
          </SelectTrigger>
          <SelectContent>
            <SelectEmpty>هیچ قالبی برای نمایش موجود نیست.</SelectEmpty>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export const DisabledAndEmpty: Story = {
  name: "حالت غیرفعال و لیست خالی (Disabled & Empty)",
  render: () => <DisabledAndEmptyDemo />,
};
