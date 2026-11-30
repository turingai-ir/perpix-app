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
import { m } from "../i18n";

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
        {m["select.captionFont"]()}
      </label>
      <Select defaultValue="vazir" disabled={args.disabled}>
        <SelectTrigger id={triggerId} variant={args.variant} error={args.error}>
          <SelectValue placeholder={m["select.selectFontPlaceholder"]()} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>{m["select.standardPersianFonts"]()}</SelectLabel>
            <SelectItem value="vazir">{m["select.fontVazirmatn"]()}</SelectItem>
            <SelectItem value="sahel">{m["select.fontSahel"]()}</SelectItem>
            <SelectItem value="shabnam">{m["select.fontShabnam"]()}</SelectItem>
            <SelectItem value="samim">{m["select.fontSamim"]()}</SelectItem>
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
        {m["select.selectFont"]()}
      </label>
      <Select defaultValue="vazir">
        <SelectTrigger id={triggerId}>
          <SelectValue placeholder={m["select.selectFontPlaceholder"]()} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>{m["select.standardPersianFonts"]()}</SelectLabel>
            <SelectItem value="vazir">{m["select.fontVazirmatn"]()}</SelectItem>
            <SelectItem value="sahel">{m["select.fontSahel"]()}</SelectItem>
            <SelectItem value="shabnam">{m["select.fontShabnam"]()}</SelectItem>
            <SelectItem value="samim">{m["select.fontSamim"]()}</SelectItem>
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
        {m["select.fontAndModelTitle"]()}
      </label>
      <Select defaultValue="vazir-bold">
        <SelectTrigger id={triggerId}>
          <SelectValue placeholder={m["select.chooseOptionPlaceholder"]()} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>{m["select.vazirmatnFamily"]()}</SelectLabel>
            <SelectItem value="vazir-light">
              {m["select.vazirLight"]()}
            </SelectItem>
            <SelectItem value="vazir-regular">
              {m["select.vazirRegular"]()}
            </SelectItem>
            <SelectItem value="vazir-medium">
              {m["select.vazirMedium"]()}
            </SelectItem>
            <SelectItem value="vazir-bold">
              {m["select.vazirBold"]()}
            </SelectItem>
            <SelectItem value="vazir-black">
              {m["select.vazirBlack"]()}
            </SelectItem>
          </SelectGroup>

          <SelectSeparator />

          <SelectGroup>
            <SelectLabel>{m["select.complementaryPersianFonts"]()}</SelectLabel>
            <SelectItem value="sahel-bold">
              {m["select.sahelBold"]()}
            </SelectItem>
            <SelectItem value="shabnam-bold">
              {m["select.shabnamBold"]()}
            </SelectItem>
            <SelectItem value="samim-regular">
              {m["select.samimRegular"]()}
            </SelectItem>
            <SelectItem value="parastoo">
              {m["select.parastooDisplay"]()}
            </SelectItem>
            <SelectItem value="yekan-bakh">
              {m["select.yekanBakh"]()}
            </SelectItem>
          </SelectGroup>

          <SelectSeparator />

          <SelectGroup>
            <SelectLabel>{m["select.latinDisplayFonts"]()}</SelectLabel>
            <SelectItem value="inter-black">
              Inter Black (TikTok Style)
            </SelectItem>
            <SelectItem value="montserrat-extrabold">
              Montserrat Extra Bold
            </SelectItem>
            <SelectItem value="bebas-neue">Bebas Neue (Viral Reels)</SelectItem>
            <SelectItem value="anton">Anton Compact</SelectItem>
            <SelectItem value="poppins-bold">Poppins Rounded</SelectItem>
          </SelectGroup>

          <SelectSeparator />

          <SelectGroup>
            <SelectLabel>{m["select.asrModels"]()}</SelectLabel>
            <SelectItem value="whisper-large-v3">
              {m["select.whisperLarge"]()}
            </SelectItem>
            <SelectItem value="whisper-turbo">
              {m["select.whisperTurbo"]()}
            </SelectItem>
            <SelectItem value="perpix-fast">PerPix Neural Engine v2</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

export const LongCategorizedList: Story = {
  name: m["select.categorizedListStory"](),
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
        {m["select.captionTemplate"]()}
      </label>
      <Select>
        <SelectTrigger id={triggerId} error aria-describedby={errorId}>
          <SelectValue placeholder={m["select.chooseStylePlaceholder"]()} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="pop">{m["select.popupWords"]()}</SelectItem>
          <SelectItem value="karaoke">{m["select.colorKaraoke"]()}</SelectItem>
          <SelectItem value="minimal">{m["select.minimalGlass"]()}</SelectItem>
        </SelectContent>
      </Select>
      <p id={errorId} className="text-caption font-medium text-destructive">
        {m["select.templateRequiredError"]()}
      </p>
    </div>
  );
}

export const WithError: Story = {
  name: m["common.validationError"](),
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
          {m["select.disabledSelect"]()}
        </label>
        <Select defaultValue="auto" disabled>
          <SelectTrigger id={disabledId}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="auto">
              {m["select.autoDetectLanguage"]()}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={partialId}
          className="block text-footnote font-medium text-foreground"
        >
          {m["select.withLockedOption"]()}
        </label>
        <Select defaultValue="1080p">
          <SelectTrigger id={partialId} variant="glass">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="720p">{m["select.quality720p"]()}</SelectItem>
            <SelectItem value="1080p">{m["select.quality1080p"]()}</SelectItem>
            <SelectItem value="4k" disabled>
              {m["select.quality4kPro"]()}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={emptyId}
          className="block text-footnote font-medium text-foreground"
        >
          {m["select.emptyStateLabel"]()}
        </label>
        <Select>
          <SelectTrigger id={emptyId}>
            <SelectValue placeholder={m["select.noResultsPlaceholder"]()} />
          </SelectTrigger>
          <SelectContent>
            <SelectEmpty>{m["select.noTemplatesAvailable"]()}</SelectEmpty>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export const DisabledAndEmpty: Story = {
  name: m["select.disabledAndEmptyStory"](),
  render: () => <DisabledAndEmptyDemo />,
};
