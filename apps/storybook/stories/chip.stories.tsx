import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronDownIcon, SparklesIcon } from "@animateicons/react/lucide";
import { Avatar } from "@perpix/ui/components/avatar";
import { Button } from "@perpix/ui/components/button";
import { Chip, ChipGroup } from "@perpix/ui/components/chip";
import { m } from "../i18n";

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
    children: m["chip.smartCaptions"](),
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
            icon={<SparklesIcon aria-hidden="true" />}
          >
            {m["common.size"]()} {size}
          </Chip>
        ))}
      </div>
    </div>
  ),
};

export const FilterCountsLoadingAndScrollable: Story = {
  render: function Render() {
    const [categories, setCategories] = useState<string[]>(["subtitle"]);
    const [format, setFormat] = useState("mp4");

    return (
      <div className="flex flex-col gap-block rounded-card bg-card p-inset shadow-raised">
        <div className="flex flex-col gap-2">
          <span className="text-footnote text-muted-foreground">
            {m["chip.multiSelectFilterTitle"]()}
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
              {m["common.autoSubtitles"]()}
            </Chip>
            <Chip value="upscale" count={18}>
              {m["common.qualityEnhancement"]()}
            </Chip>
            <Chip value="dubbing" count={9}>
              {m["common.smartDubbing"]()}
            </Chip>
            <Chip value="translate" count={31}>
              {m["common.liveTranslation"]()}
            </Chip>
            <Chip value="sync" loading>
              {m["chip.syncing"]()}
            </Chip>
          </ChipGroup>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-footnote text-muted-foreground">
            {m["chip.singleSelectMenuTitle"]()}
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
              endIcon={<ChevronDownIcon aria-hidden="true" />}
            >
              {m["chip.moreFormats"]()}
            </Chip>
          </ChipGroup>
        </div>
      </div>
    );
  },
};

export const DeletableTagsAndAvatars: Story = {
  render: function Render() {
    const initialTags = [
      { id: "1", name: m["common.sampleUserName"]() },
      { id: "2", name: m["chip.sampleUserNameAmir"]() },
      { id: "3", name: m["chip.sampleUserNameNiloufar"]() },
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
              deleteLabel={m["chip.removeItem"]({ p0: tag.name })}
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
              {m["chip.restoreTags"]()}
            </Button>
          ) : null}
        </div>
      </div>
    );
  },
};
