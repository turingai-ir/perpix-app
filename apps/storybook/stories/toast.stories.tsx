import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CheckCircleIcon,
  InfoIcon,
  WarningCircleIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { Button } from "@perpix/ui/components/button";
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastPortal,
  ToastProgress,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  Toaster,
  toast,
  useToastManager,
  type ToastVariant,
} from "@perpix/ui/components/toast";

const meta = {
  title: "Components/Toast",
  component: Toast,
  args: {
    variant: "default",
    stacked: false,
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "success", "destructive", "warning", "info"],
    },
    stacked: {
      control: "boolean",
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[50vh] w-full max-w-md flex-col items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Toast>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <ToastProvider>
      <Toast variant={args.variant} stacked={args.stacked}>
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <InfoIcon
            size={20}
            weight="fill"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-info"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <ToastTitle>تغییرات پروژه ذخیره شد</ToastTitle>
            <ToastDescription>
              زیرنویس هوشمند با تنظیمات جدید همگام‌سازی گردید.
            </ToastDescription>
          </div>
        </div>
        <ToastAction render={<Button variant="glass" size="xs" />}>
          مشاهده
        </ToastAction>
        <ToastClose closeLabel="بستن اعلان" />
        <ToastProgress duration={5000} variant={args.variant ?? "default"} />
      </Toast>
    </ToastProvider>
  ),
};

function StackedToastDemo() {
  const toastManager = useToastManager();

  const triggerSample = (
    variant: ToastVariant,
    title: string,
    description: string,
  ) => {
    toastManager.add({
      title,
      description,
      data: { variant },
    });
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="w-full text-center">
        <h3 className="text-headline font-semibold text-foreground">
          سیستم نوتیفیکیشن فشرده و کارتی
        </h3>
        <p className="text-footnote text-muted-foreground">
          پیام‌ها در پایین به شکل کارت روی هم فشرده (Stack) می‌شوند و با هاور یا
          فوکوس باز می‌شوند.
        </p>
      </div>

      <div className="grid w-full grid-cols-2 gap-2 pt-2">
        <Button
          variant="success"
          size="sm"
          onClick={() =>
            triggerSample(
              "success",
              "پروژه با موفقیت خروجی گرفته شد",
              "فایل ویدیویی ۱۰۸۰p آماده دانلود است.",
            )
          }
        >
          <CheckCircleIcon size={16} aria-hidden="true" />
          موفقیت
        </Button>

        <Button
          variant="destructive"
          size="sm"
          onClick={() =>
            triggerSample(
              "destructive",
              "خطا در اتصال به هوش مصنوعی",
              "پاسخی از مدل زبانی دریافت نشد. مجدداً تلاش کنید.",
            )
          }
        >
          <XCircleIcon size={16} aria-hidden="true" />
          خطا
        </Button>

        <Button
          variant="tinted"
          size="sm"
          onClick={() =>
            triggerSample(
              "warning",
              "هشدار نویز میکروفون",
              "صداهای پس‌زمینه بیش از حد استاندارد است.",
            )
          }
        >
          <WarningCircleIcon size={16} aria-hidden="true" />
          هشدار
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            triggerSample(
              "info",
              "پروژه در حال رندرینگ ابری",
              "تخمین زمان باقی‌مانده: حدود ۲ دقیقه.",
            )
          }
        >
          <InfoIcon size={16} aria-hidden="true" />
          اطلاعیه
        </Button>
      </div>

      <ToastPortal>
        <ToastViewport stacked>
          {toastManager.toasts.map((item) => {
            const data = item.data as { variant?: ToastVariant } | undefined;
            const variant = data?.variant ?? "default";
            return (
              <Toast key={item.id} toast={item} variant={variant} stacked>
                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <ToastTitle>{item.title}</ToastTitle>
                    {item.description ? (
                      <ToastDescription>{item.description}</ToastDescription>
                    ) : null}
                  </div>
                </div>
                <ToastClose closeLabel="بستن اعلان" />
              </Toast>
            );
          })}
        </ToastViewport>
      </ToastPortal>
    </div>
  );
}

export const StackedNotifications: Story = {
  name: "دسته کارتی فشرده (Stacked Notifications)",
  render: () => (
    <ToastProvider limit={4}>
      <StackedToastDemo />
    </ToastProvider>
  ),
};

export const StandaloneVariants: Story = {
  name: "تمام متریال‌ها (All Variants)",
  render: () => (
    <ToastProvider>
      <div className="flex w-full flex-col gap-3">
        <Toast variant="default">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <InfoIcon
              size={18}
              aria-hidden="true"
              className="shrink-0 text-primary"
            />
            <ToastTitle>پیام پیش‌فرض خنثی</ToastTitle>
          </div>
          <ToastClose closeLabel="بستن اعلان" />
        </Toast>

        <Toast variant="success">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <CheckCircleIcon
              size={18}
              weight="fill"
              aria-hidden="true"
              className="shrink-0 text-success"
            />
            <ToastTitle>عملیات با موفقیت انجام شد</ToastTitle>
          </div>
          <ToastClose closeLabel="بستن اعلان" />
          <ToastProgress duration={5000} variant="success" />
        </Toast>

        <Toast variant="destructive">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <XCircleIcon
              size={18}
              weight="fill"
              aria-hidden="true"
              className="shrink-0 text-destructive"
            />
            <ToastTitle>خطای بحرانی در سیستم</ToastTitle>
          </div>
          <ToastClose closeLabel="بستن اعلان" />
          <ToastProgress duration={5000} variant="destructive" />
        </Toast>

        <Toast variant="warning">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <WarningCircleIcon
              size={18}
              weight="fill"
              aria-hidden="true"
              className="shrink-0 text-warning"
            />
            <ToastTitle>فضای دیسک در حال اتمام است</ToastTitle>
          </div>
          <ToastClose closeLabel="بستن اعلان" />
          <ToastProgress duration={5000} variant="warning" />
        </Toast>

        <Toast variant="info">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <InfoIcon
              size={18}
              weight="fill"
              aria-hidden="true"
              className="shrink-0 text-info"
            />
            <ToastTitle>نسخه جدید آماده دریافت است</ToastTitle>
          </div>
          <ToastClose closeLabel="بستن اعلان" />
          <ToastProgress duration={5000} variant="info" />
        </Toast>
      </div>
    </ToastProvider>
  ),
};

function ImperativeToasterDemo() {
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="w-full text-center">
        <h3 className="text-headline font-semibold text-foreground">
          فراخوانی دستوری بدون نیاز به Boilerplate
        </h3>
        <p className="text-footnote text-muted-foreground">
          با قرار دادن یک‌باره کامپوننت Toaster، با توابع toast.success یا
          toast.promise نوتیفیکیشن صادر کنید.
        </p>
        {lastAction ? (
          <p className="pt-1 text-caption text-primary">{lastAction}</p>
        ) : null}
      </div>

      <div className="grid w-full grid-cols-2 gap-2 pt-2">
        <Button
          variant="success"
          size="sm"
          onClick={() => {
            toast.success("پروژه با موفقیت ذخیره شد", {
              description: "تغییرات در سرور ابری همگام‌سازی گردید.",
            });
          }}
        >
          <CheckCircleIcon size={16} aria-hidden="true" />
          toast.success
        </Button>

        <Button
          variant="destructive"
          size="sm"
          onClick={() => {
            toast.error("خطا در پردازش تصویر", {
              description: "فرمت فایل بارگذاری‌شده نامعتبر است.",
            });
          }}
        >
          <XCircleIcon size={16} aria-hidden="true" />
          toast.error
        </Button>

        <Button
          variant="tinted"
          size="sm"
          onClick={() => {
            void toast.promise(
              new Promise((resolve) => setTimeout(resolve, 2000)),
              {
                loading: "در حال بهینه‌سازی تایم‌لاین...",
                success: "بهینه‌سازی با موفقیت انجام شد!",
                error: "خطا در بهینه‌سازی",
              },
            );
          }}
        >
          toast.promise
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            toast("اعلان عمومی", {
              description: "نسخه جدید ۲.۴ در دسترس است.",
              action: {
                label: "به‌روزرسانی",
                onClick: () => setLastAction("فرایند به‌روزرسانی آغاز شد."),
              },
            });
          }}
        >
          toast + Action
        </Button>
      </div>

      <Toaster closeLabel="بستن اعلان" />
    </div>
  );
}

export const ImperativeToaster: Story = {
  name: "فراخوانی دستوری (Imperative toast.* API)",
  render: () => <ImperativeToasterDemo />,
};
