import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@perpix/ui/components/avatar";

const meta = {
  title: "Components/Avatar",
  component: Avatar,
  args: {
    variant: "default",
    size: "default",
    name: "سارا محمدی",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "glass"],
    },
    size: {
      control: "select",
      options: ["xs", "sm", "default", "lg", "xl"],
    },
    status: {
      control: "select",
      options: [undefined, "online", "busy", "away", "offline"],
    },
    name: {
      control: "text",
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-8 p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Avatar>;
export default meta;

type Story = StoryObj<typeof meta>;

const sampleImage =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80";

export const Playground: Story = {};

export const Default: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar>
        <AvatarImage src={sampleImage} alt="پروفایل سارا محمدی" />
        <AvatarFallback aria-hidden="true">س‌م</AvatarFallback>
      </Avatar>

      <Avatar name="امیر رضایی" />

      <Avatar variant="glass" name="PerPix Studio">
        <AvatarFallback className="bg-primary font-semibold text-primary-foreground">
          P
        </AvatarFallback>
      </Avatar>
    </div>
  ),
};

export const AllSizes: Story = {
  name: "همه سایزها (All Sizes)",
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar size="xs">
        <AvatarImage src={sampleImage} alt="آواتار خیلی کوچک" />
        <AvatarFallback aria-hidden="true">XS</AvatarFallback>
      </Avatar>
      <Avatar size="sm">
        <AvatarImage src={sampleImage} alt="آواتار کوچک" />
        <AvatarFallback aria-hidden="true">SM</AvatarFallback>
      </Avatar>
      <Avatar size="default">
        <AvatarImage src={sampleImage} alt="آواتار متوسط" />
        <AvatarFallback aria-hidden="true">MD</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarImage src={sampleImage} alt="آواتار بزرگ" />
        <AvatarFallback aria-hidden="true">LG</AvatarFallback>
      </Avatar>
      <Avatar size="xl">
        <AvatarImage src={sampleImage} alt="آواتار خیلی بزرگ" />
        <AvatarFallback aria-hidden="true">XL</AvatarFallback>
      </Avatar>
    </div>
  ),
};

export const StatusIndicators: Story = {
  name: "نشانگر وضعیت (Status Indicators)",
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <div className="flex flex-col items-center gap-1.5">
        <Avatar status="online" statusLabel="آنلاین" name="سارا" size="lg">
          <AvatarImage src={sampleImage} alt="سارا (آنلاین)" />
          <AvatarFallback aria-hidden="true">س</AvatarFallback>
        </Avatar>
        <span className="text-caption font-medium text-success">آنلاین</span>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <Avatar status="busy" statusLabel="مشغول" name="امیر" size="lg" />
        <span className="text-caption font-medium text-destructive">مشغول</span>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <Avatar
          status="away"
          statusLabel="در دسترس نیست"
          name="نگار"
          size="lg"
        />
        <span className="text-caption font-medium text-warning">
          در دسترس نیست
        </span>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <Avatar
          status="offline"
          statusLabel="آفلاین"
          name="کیان"
          size="lg"
        />
        <span className="text-caption font-medium text-muted-foreground">
          آفلاین
        </span>
      </div>
    </div>
  ),
};

export const AvatarGroupDemo: Story = {
  name: "گروه آواتارها (Avatar Group)",
  render: () => (
    <div className="flex flex-col items-center gap-3">
      <span className="text-caption font-medium text-muted-foreground">
        اعضای فعال تیم ویرایش پروژه:
      </span>
      <AvatarGroup>
        <Avatar size="default">
          <AvatarImage
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
            alt="سارا محمدی"
          />
          <AvatarFallback aria-hidden="true">س‌م</AvatarFallback>
        </Avatar>
        <Avatar size="default">
          <AvatarImage
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
            alt="علی کریمی"
          />
          <AvatarFallback aria-hidden="true">ع‌ک</AvatarFallback>
        </Avatar>
        <Avatar size="default">
          <AvatarImage
            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80"
            alt="مریم رضایی"
          />
          <AvatarFallback aria-hidden="true">م‌ر</AvatarFallback>
        </Avatar>
        <Avatar size="default" aria-label="۴ عضو دیگر">
          <AvatarFallback className="text-caption tabular-nums">
            +۴
          </AvatarFallback>
        </Avatar>
      </AvatarGroup>
    </div>
  ),
};

export const AutoInitials: Story = {
  name: "تولید خودکار حروف ابتدایی (Auto Initials)",
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <div className="flex flex-col items-center gap-1">
        <Avatar name="علی احمدی" size="lg" />
        <span className="text-caption text-muted-foreground">علی احمدی</span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <Avatar name="سارا محمدی" size="lg" />
        <span className="text-caption text-muted-foreground">سارا محمدی</span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <Avatar name="John Doe" size="lg" />
        <span className="text-caption text-muted-foreground">John Doe</span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <Avatar name="PerPix AI" variant="glass" size="lg" />
        <span className="text-caption text-muted-foreground">PerPix AI</span>
      </div>
    </div>
  ),
};
