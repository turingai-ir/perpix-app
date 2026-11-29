import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@perpix/ui/components/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@perpix/ui/components/dialog";

const meta = {
  title: "Components/Dialog",
  component: DialogContent,
  args: {
    variant: "glass",
    size: "sm",
    closeLabel: "بستن",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["glass", "flat"],
    },
    size: {
      control: "select",
      options: ["sm", "default", "lg", "xl", "full"],
    },
    closeLabel: {
      control: "text",
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DialogContent>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Dialog>
      <DialogTrigger render={<Button variant="tinted" />}>
        باز کردن مودال (Playground)
      </DialogTrigger>
      <DialogContent
        variant={args.variant}
        size={args.size}
        closeLabel={args.closeLabel}
      >
        <DialogHeader>
          <DialogTitle>خروجی و ذخیره‌سازی ویدیو</DialogTitle>
          <DialogDescription>
            آیا مایل به ذخیره‌سازی تغییرات و اعمال زیرنویس روی ویدیو نهایی هستید؟
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="tinted" />}>
            تایید و ادامه
          </DialogClose>
          <DialogClose render={<Button variant="glass" />}>انصراف</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const Default: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="tinted" />}>
        باز کردن مودال شیشه‌ای
      </DialogTrigger>
      <DialogContent closeLabel="بستن">
        <DialogHeader>
          <DialogTitle>خروجی و ذخیره‌سازی ویدیو</DialogTitle>
          <DialogDescription>
            آیا مایل به ذخیره‌سازی تغییرات و اعمال زیرنویس روی ویدیو نهایی هستید؟
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="tinted" />}>
            تایید و ادامه
          </DialogClose>
          <DialogClose render={<Button variant="glass" />}>انصراف</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

function DestructiveDialogDemo() {
  const [deleted, setDeleted] = useState(false);

  return (
    <div className="flex flex-col items-center gap-group">
      <Dialog>
        <DialogTrigger render={<Button variant="destructive" />}>
          حذف پروژه (Alert Modal)
        </DialogTrigger>
        <DialogContent closeLabel="بستن">
          <DialogHeader>
            <DialogTitle>حذف دائمی فایل ویدیو</DialogTitle>
            <DialogDescription>
              این فایل و تمامی لایه‌ها و زمان‌بندی‌های زیرنویس پاک خواهند شد.
              آیا مایل به ادامه هستید؟
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose
              render={<Button variant="destructive" />}
              onClick={() => setDeleted(true)}
            >
              حذف دائمی
            </DialogClose>
            <DialogClose render={<Button variant="glass" />}>انصراف</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {deleted ? (
        <p className="text-footnote text-destructive">فایل ویدیو حذف شد.</p>
      ) : null}
    </div>
  );
}

export const DestructiveAlert: Story = {
  name: "هشدار حذف (Destructive Alert)",
  render: () => <DestructiveDialogDemo />,
};

export const LongScrollableWithPinnedHeaderFooter: Story = {
  name: "بدنه اسکرول‌خور با هدر و فوتر ثابت (Pinned Header/Footer)",
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="glass" />}>
        قوانین و شرایط
      </DialogTrigger>
      <DialogContent size="default" closeLabel="بستن">
        <DialogHeader>
          <DialogTitle>شرایط استفاده و پردازش محتوا</DialogTitle>
          <DialogDescription>
            هدر و فوتر به صورت ثابت قرار گرفته‌اند و فقط متن بدنه اسکرول می‌خورد.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-3 text-body leading-relaxed text-muted-foreground">
          <p>
            ۱. پردازش صوتی و تبدیل گفتار به متن بر روی سرورهای ابری امن با
            الگوریتم‌های یادگیری عمیق به صورت لحظه‌ای انجام می‌شود.
          </p>
          <p>
            ۲. داده‌های متنی و فایل‌های ویدئویی پس از اتمام پردازش و تایید نهایی
            توسط کاربر، فقط تا موعد انقضای مشخص در پایگاه داده باقی می‌مانند.
          </p>
          <p>
            ۳. طراحی رابط کاربری بر پایه استانداردهای بومی موبایل انجام شده و
            تمامی کنترل‌ها دارای ناحیه لمسی حداقل ۴۴ پیکسل هستند.
          </p>
          <p>
            ۴. بازخورد لمسی در کمتر از ۱۰۰ میلی‌ثانیه با انیمیشن‌های نرم مبتنی
            بر CSS بدون فشار بر پردازنده اجرا می‌گردد.
          </p>
          <p>
            ۵. شفافیت شیشه‌ای مایع (Liquid Glass) در پس‌زمینه‌های تاریک و روشن
            به‌صورت خودکار شدت نور حاشیه‌ها را تنظیم می‌کند.
          </p>
          <p>
            ۶. در صورت کاهش اتصال اینترنت، تغییرات در مخزن محلی کاربر ذخیره شده
            و به محض بازیابی شبکه همگام‌سازی می‌شوند.
          </p>
          <p>
            ۷. تمامی لایه‌های تایم‌لاین از شتاب‌دهنده گرافیکی برای رندر روان ۶۰
            فریم بر ثانیه بهره می‌برند.
          </p>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="brand" />}>
            پذیرش کلیه شرایط و ادامه
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const SizeVariants: Story = {
  name: "اندازه‌ها و متریال‌ها (Sizes & Variants)",
  render: () => (
    <div className="flex flex-wrap justify-center gap-group">
      {(["sm", "default", "lg", "xl", "full"] as const).map((size) => (
        <Dialog key={size}>
          <DialogTrigger render={<Button variant="glass" size="sm" />}>
            سایز {size}
          </DialogTrigger>
          <DialogContent size={size} closeLabel="بستن">
            <DialogHeader>
              <DialogTitle>سایز {size}</DialogTitle>
              <DialogDescription>
                نمایش کادر مودال با پروفایل عرض {size}.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="tinted" />}>
                تایید
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ))}

      <Dialog>
        <DialogTrigger render={<Button variant="outline" size="sm" />}>
          متریال مات (Flat)
        </DialogTrigger>
        <DialogContent variant="flat" size="default" closeLabel="بستن">
          <DialogHeader>
            <DialogTitle>حالت بدون بلور (Flat)</DialogTitle>
            <DialogDescription>
              مناسب برای باز شدن روی ویدیوی در حال پخش یا بوم فعال.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="tinted" />}>تایید</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  ),
};
