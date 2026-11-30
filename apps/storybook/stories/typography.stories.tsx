import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Typography,
  TypographyBlockquote,
  TypographyCode,
  TypographyKbd,
  TypographyLead,
  TypographyList,
  TypographyMark,
} from "@perpix/ui/components/typography";
import { m } from "../i18n";

const TYPE_ROLES = [
  "large-title",
  "title-1",
  "title-2",
  "title-3",
  "headline",
  "body",
  "subhead",
  "footnote",
  "caption",
] as const;

const TONES = [
  "default",
  "muted",
  "primary",
  "success",
  "warning",
  "destructive",
] as const;

const meta = {
  title: "Components/Typography",
  component: Typography,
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
      options: [...TYPE_ROLES],
    },
    tone: {
      control: "select",
      options: [...TONES, "inherit"],
    },
    weight: {
      control: "select",
      options: ["normal", "medium", "semibold", "bold"],
    },
    align: {
      control: "select",
      options: ["start", "center", "end"],
    },
    decoration: {
      control: "select",
      options: ["none", "underline", "line-through"],
    },
    wrap: {
      control: "select",
      options: ["normal", "balance", "pretty", "nowrap"],
    },
    gradient: {
      control: "boolean",
    },
    italic: {
      control: "boolean",
    },
    truncate: {
      control: "boolean",
    },
    numeric: {
      control: "boolean",
    },
    selectable: {
      control: "boolean",
    },
  },
  args: {
    variant: "body",
    tone: "default",
    children: m["typography.sampleHeadline"](),
  },
} satisfies Meta<typeof Typography>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const TypeScale: Story = {
  render: () => (
    <div className="flex flex-col gap-block rounded-card bg-card p-inset shadow-raised">
      {TYPE_ROLES.map((role) => (
        <div
          key={role}
          className="flex flex-col gap-1 border-b border-border/50 pb-3 last:border-b-0 last:pb-0"
        >
          <Typography variant="caption" tone="muted" dir="ltr" align="start">
            {role}
          </Typography>
          <Typography variant={role}>
            {m["typography.sampleRoleText"]()}
          </Typography>
        </div>
      ))}
    </div>
  ),
};

export const SemanticTones: Story = {
  render: () => (
    <div className="flex flex-col gap-group rounded-card bg-card p-inset shadow-raised">
      {TONES.map((tone) => (
        <Typography key={tone} variant="headline" tone={tone}>
          {m["typography.semanticColorPrefix"]()}
          {tone}
          {m["typography.semanticColorSuffix"]()}
        </Typography>
      ))}
    </div>
  ),
};

export const RichContentAndParts: Story = {
  render: () => (
    <article className="flex flex-col gap-block rounded-card bg-card p-inset-lg shadow-raised">
      <div className="flex flex-col gap-2">
        <Typography variant="large-title" gradient wrap="balance">
          {m["typography.leadTitle"]()}
        </Typography>
        <TypographyLead>
          {m["typography.leadTextStart"]()}{" "}
          <TypographyMark>
            {m["typography.readableHighlights"]()}
          </TypographyMark>{" "}
          {m["typography.leadTextEnd"]()}
        </TypographyLead>
      </div>

      <TypographyBlockquote>
        {m["typography.sampleQuote"]()}
      </TypographyBlockquote>

      <div className="grid grid-cols-1 gap-block sm:grid-cols-2">
        <TypographyList variant="unordered">
          <li>{m["typography.rtlLtrSupport"]()}</li>
          <li>{m["typography.tabularNumerals"]()}</li>
          <li>{m["typography.highContrastCompatible"]()}</li>
        </TypographyList>

        <TypographyList variant="ordered">
          <li>{m["typography.chooseVideoFile"]()}</li>
          <li>{m["typography.autoGenerateCaptions"]()}</li>
          <li>{m["typography.finalExportVazirmatn"]()}</li>
        </TypographyList>
      </div>

      <div className="flex flex-wrap items-center gap-group">
        <Typography variant="subhead" tone="muted">
          {m["typography.quickSaveShortcut"]()}
        </Typography>
        <TypographyKbd>⌘S</TypographyKbd>
        <TypographyCode
          copyable
          copyLabel={m["typography.copyCommand"]()}
          copiedLabel={m["typography.copied"]()}
        >
          pnpm --filter @perpix/ui test
        </TypographyCode>
      </div>
    </article>
  ),
};

export const TruncationNumericAndDecoration: Story = {
  render: () => (
    <div className="flex flex-col gap-block rounded-card bg-card p-inset shadow-raised">
      <div className="max-w-xs">
        <Typography variant="subhead" truncate>
          {m["typography.truncateSample"]()}
        </Typography>
      </div>
      <div className="max-w-sm">
        <Typography variant="body" lineClamp={2} tone="muted">
          {m["typography.lineClampSample"]()}
        </Typography>
      </div>
      <div className="flex flex-wrap items-center gap-block">
        <Typography variant="title-3" numeric>
          {m["typography.samplePriceTimer"]()}
        </Typography>
        <Typography variant="body" decoration="line-through" tone="muted">
          {m["typography.previousPrice"]()}
        </Typography>
        <Typography variant="body" decoration="underline" tone="primary">
          {m["typography.viewDetails"]()}
        </Typography>
      </div>
    </div>
  ),
};
