import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CaretDownIcon, SparkleIcon } from "@phosphor-icons/react";
import { Avatar } from "@perpix/ui/components/avatar";
import { Button } from "@perpix/ui/components/button";
import { Chip, ChipGroup } from "@perpix/ui/components/chip";

const VARIANTS = [
  "glass",
  "flat",
  "solid",
  "outline",
  "tinted",
  "info",
  "success",
  "warning",
  "destructive",
] as const;

const meta = {
  title: "Components/Chip",
  component: Chip,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <div className="w-full max-w-xl">
          <Story />
        </div>
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: "select",
      options: [...VARIANTS],
    },
    size: {
      control: "select",
      options: ["sm", "default", "lg"],
    },
    shape: {
      control: "select",
      options: ["pill", "rounded"],
    },
    selectable: {
      control: "boolean",
    },
    loading: {
      control: "boolean",
    },
    deletable: {
      control: "boolean",
    },
    disabled: {
      control: "boolean",
    },
  },
  args: {
    variant: "glass",
    size: "default",
    shape: "pill",
    selectable: true,
    loading: false,
    deletable: false,
    disabled: false,
    children: "زیرنویس هوشمند",
  },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllVariantsAndSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-block rounded-card bg-card p-inset shadow-raised">
      <div className="flex flex-wrap items-center gap-group">
        {VARIANTS.map((variant) => (
          <Chip key={variant} variant={variant}>
            {variant}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-group">
        {(["sm", "default", "lg"] as const).map((size) => (
          <Chip
            key={size}
            size={size}
            variant="solid"
            icon={<SparkleIcon aria-hidden="true" />}
          >
            سایز {size}
          </Chip>
        ))}
      </div>
    </div>
  ),
};

export const FilterCountsLoadingAndScrollable: Story = {
  render: () => {
    const [categories, setCategories] = useState<string[]>(["subtitle"]);
    const [format, setFormat] = useState("mp4");

    return (
      <div className="flex flex-col gap-block rounded-card bg-card p-inset shadow-raised">
        <div className="flex flex-col gap-2">
          <span className="text-footnote text-muted-foreground">
            فیلتر چندانتخابی (حداکثر ۲ مورد) با شمارنده و اسکرول افقی
          </span>
          <ChipGroup
            type="multiple"
            maxSelections={2}
            scrollable
            value={categories}
            onValueChange={(next) =>
              setCategories(Array.isArray(next) ? next : [])
            }
          >
            <Chip value="subtitle" count={24}>
              زیرنویس خودکار
            </Chip>
            <Chip value="upscale" count={18}>
              افزایش کیفیت
            </Chip>
            <Chip value="dubbing" count={9}>
              دوبله هوشمند
            </Chip>
            <Chip value="translate" count={31}>
              ترجمه همزمان
            </Chip>
            <Chip value="sync" loading>
              در حال همگام‌سازی
            </Chip>
          </ChipGroup>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-footnote text-muted-foreground">
            انتخاب تکی و چیپ دارای منو
          </span>
          <ChipGroup
            type="single"
            value={format}
            onValueChange={(next) =>
              setFormat(typeof next === "string" ? next : "")
            }
          >
            <Chip value="mp4" variant="outline">
              MP4
            </Chip>
            <Chip value="webm" variant="outline">
              WebM
            </Chip>
            <Chip
              value="more"
              variant="outline"
              showCheckIcon={false}
              endIcon={<CaretDownIcon aria-hidden="true" />}
            >
              فرمت‌های بیشتر
            </Chip>
          </ChipGroup>
        </div>
      </div>
    );
  },
};

export const DeletableTagsAndAvatars: Story = {
  render: () => {
    const initialTags = [
      { id: "1", name: "سارا محمدی" },
      { id: "2", name: "امیرحسین رضایی" },
      { id: "3", name: "نیلوفر کریمی" },
    ];
    const [tags, setTags] = useState(initialTags);

    return (
      <div className="flex flex-col gap-block rounded-card bg-card p-inset shadow-raised">
        <div className="flex flex-wrap items-center gap-group">
          {tags.map((tag) => (
            <Chip
              key={tag.id}
              variant="solid"
              avatar={<Avatar size="xs" name={tag.name} />}
              deletable
              deleteLabel={`حذف ${tag.name}`}
              onDelete={() =>
                setTags((prev) => prev.filter((item) => item.id !== tag.id))
              }
            >
              {tag.name}
            </Chip>
          ))}
          {tags.length === 0 ? (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => setTags(initialTags)}
            >
              بازگردانی برچسب‌ها
            </Button>
          ) : null}
        </div>
      </div>
    );
  },
};
