import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  FilmIcon,
  PlusIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { Chip } from "@perpix/ui/components/chip";
import {
  PromptComposer,
  PromptComposerActions,
  PromptComposerAttachments,
  PromptComposerInput,
  PromptComposerParams,
  PromptComposerSubmit,
} from "@perpix/ui/components/prompt-composer";

const meta = {
  title: "Components/PromptComposer",
  component: PromptComposer,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <div className="w-full max-w-2xl">
          <Story />
        </div>
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: "select",
      options: ["glass", "flat"],
    },
    busy: {
      control: "boolean",
    },
  },
  args: {
    variant: "glass",
    busy: false,
  },
} satisfies Meta<typeof PromptComposer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Playground(args) {
    const [prompt, setPrompt] = useState("");

    return (
      <PromptComposer
        {...args}
        render={
          <form
            onSubmit={(event) => {
              event.preventDefault();
            }}
          />
        }
      >
        <PromptComposerInput
          aria-label="متن پرامپت"
          placeholder="تصویر یا ویدیویی که می‌خواهید بسازید را توصیف کنید..."
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          clearable
          clearLabel="پاک کردن پرامپت"
          onClear={() => setPrompt("")}
        />
        <PromptComposerActions>
          <div className="flex items-center gap-group">
            <Button
              type="button"
              variant="subtle"
              size="icon"
              aria-label="افزودن فایل مرجع"
            >
              <PlusIcon aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="subtle"
              size="icon"
              aria-label="تنظیمات تولید"
            >
              <SlidersHorizontalIcon aria-hidden="true" />
            </Button>
          </div>
          <PromptComposerSubmit
            loading={args.busy}
            loadingText="در حال ساخت..."
            aria-label="ساخت با هوش مصنوعی"
          >
            ساخت
          </PromptComposerSubmit>
        </PromptComposerActions>
      </PromptComposer>
    );
  },
};

export const WithAttachmentsAndParams: Story = {
  render: function WithAttachmentsAndParams() {
    const [prompt, setPrompt] = useState(
      "پرتره سینمایی با نورپردازی طلایی غروب و عمق میدان نرم",
    );
    const [ratio, setRatio] = useState("16:9");
    const [attachments, setAttachments] = useState([
      { id: "ref-1", label: "مرجع نورپردازی" },
      { id: "ref-2", label: "فریم اول ویدیو" },
    ]);

    return (
      <PromptComposer
        render={
          <form
            onSubmit={(event) => {
              event.preventDefault();
            }}
          />
        }
      >
        {attachments.length > 0 ? (
          <PromptComposerAttachments aria-label="فایل‌های مرجع">
            {attachments.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-2 rounded-control bg-muted p-1 ps-2"
              >
                <span className="inline-flex size-8 items-center justify-center rounded-md bg-primary/15 text-primary">
                  <FilmIcon aria-hidden="true" className="size-4" />
                </span>
                <span className="text-footnote font-medium text-foreground">
                  {item.label}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`حذف ${item.label}`}
                  onClick={() =>
                    setAttachments((prev) =>
                      prev.filter((entry) => entry.id !== item.id),
                    )
                  }
                >
                  <XIcon aria-hidden="true" />
                </Button>
              </div>
            ))}
          </PromptComposerAttachments>
        ) : null}

        <PromptComposerInput
          aria-label="متن پرامپت"
          placeholder="توضیحات خود را بنویسید..."
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          clearable
          clearLabel="پاک کردن پرامپت"
          onClear={() => setPrompt("")}
        />

        <PromptComposerParams aria-label="پارامترهای تولید">
          {["16:9", "9:16", "1:1"].map((value) => (
            <Chip
              key={value}
              selected={ratio === value}
              onClick={() => setRatio(value)}
            >
              {value}
            </Chip>
          ))}
          <Chip>1080p</Chip>
          <Chip>5 ثانیه</Chip>
          <Chip>Pro v2</Chip>
        </PromptComposerParams>

        <PromptComposerActions>
          <div className="flex items-center gap-group">
            <Button
              type="button"
              variant="subtle"
              size="icon"
              aria-label="افزودن فایل مرجع"
            >
              <PlusIcon aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="subtle"
              size="icon"
              aria-label="تنظیمات تولید"
            >
              <SlidersHorizontalIcon aria-hidden="true" />
            </Button>
          </div>
          <PromptComposerSubmit cost="۱۲" aria-label="ساخت با ۱۲ اعتبار">
            ساخت
          </PromptComposerSubmit>
        </PromptComposerActions>
      </PromptComposer>
    );
  },
};

export const Busy: Story = {
  args: {
    busy: true,
  },
  render: (args) => (
    <PromptComposer {...args} busy>
      <PromptComposerInput
        aria-label="متن پرامپت"
        defaultValue="یک صحنه هوایی آرام از جنگل‌های مه‌آلود شمال در سپیده‌دم"
        disabled
      />
      <PromptComposerActions>
        <div className="flex items-center gap-group">
          <Button
            type="button"
            variant="subtle"
            size="icon"
            disabled
            aria-label="افزودن فایل مرجع"
          >
            <PlusIcon aria-hidden="true" />
          </Button>
        </div>
        <PromptComposerSubmit
          loading
          loadingText="در حال ساخت..."
          aria-label="در حال ساخت"
        >
          ساخت
        </PromptComposerSubmit>
      </PromptComposerActions>
    </PromptComposer>
  ),
};

export const FlatVariant: Story = {
  args: {
    variant: "flat",
  },
  render: (args) => (
    <PromptComposer {...args} variant="flat">
      <PromptComposerInput
        aria-label="متن پرامپت"
        placeholder="برای حالت داخلی کارت یا پس‌زمینه ساده بنویسید..."
      />
      <PromptComposerParams aria-label="پارامترهای تولید">
        <Chip>1:1</Chip>
        <Chip>HD</Chip>
        <Chip>استاندارد</Chip>
      </PromptComposerParams>
      <PromptComposerActions>
        <div className="flex items-center gap-group">
          <Button
            type="button"
            variant="subtle"
            size="icon"
            aria-label="افزودن فایل مرجع"
          >
            <PlusIcon aria-hidden="true" />
          </Button>
        </div>
        <PromptComposerSubmit aria-label="ساخت تصویر">ساخت</PromptComposerSubmit>
      </PromptComposerActions>
    </PromptComposer>
  ),
};

export const WithCostBadge: Story = {
  render: () => (
    <PromptComposer>
      <PromptComposerInput
        aria-label="متن پرامپت"
        defaultValue="انیمیشن کوتاه از موج‌های شیشه‌ای بنفش با بازتاب نور نرم"
        clearable
        clearLabel="پاک کردن پرامپت"
      />
      <PromptComposerActions>
        <div className="flex items-center gap-group">
          <Button
            type="button"
            variant="subtle"
            size="icon"
            aria-label="افزودن فایل مرجع"
          >
            <PlusIcon aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="subtle"
            size="icon"
            aria-label="تنظیمات تولید"
          >
            <SlidersHorizontalIcon aria-hidden="true" />
          </Button>
        </div>
        <PromptComposerSubmit cost="۲۵" aria-label="ساخت با ۲۵ اعتبار">
          ساخت ویدیو
        </PromptComposerSubmit>
      </PromptComposerActions>
    </PromptComposer>
  ),
};
