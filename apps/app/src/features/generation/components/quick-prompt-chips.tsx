import type { FC } from "react";
import { useNavigate } from "react-router";
import { SparklesIcon } from "@animateicons/react/lucide";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { APP_ROUTES_KEY } from "@/app/router/routes";

type QuickChip = {
  label: string;
  prompt: string;
};

const CHIPS_BY_MEDIA: Record<"IMAGE" | "VIDEO", readonly QuickChip[]> = {
  IMAGE: [
    {
      label: "عکاسی محصول",
      prompt:
        "عکاسی تبلیغاتی از یک محصول لوکس روی سنگ مرمر تیره، نورپردازی استودیویی دراماتیک، جزئیات 8K",
    },
    {
      label: "پرتره استودیویی",
      prompt:
        "پرتره سینمایی با نورپردازی نرم استودیویی، پس‌زمینه محو بوکه، جزئیات طبیعی پوست، کیفیت 8K",
    },
    {
      label: "لوگوی مینیمال",
      prompt:
        "طراحی لوگوی مدرن و مینیمال با خطوط هندسی تمیز، پس‌زمینه تک‌رنگ مات، سبک برندینگ حرفه‌ای",
    },
  ],
  VIDEO: [
    {
      label: "تیزر تبلیغاتی",
      prompt:
        "نمای سینمایی اسلوموشن تبلیغاتی با نورپردازی استودیویی و حرکت نرم دوربین روی محصول مدرن",
    },
    {
      label: "طبیعت سینمایی",
      prompt:
        "حرکت هوایی آرام بر فراز کوهستان مه‌آلود هنگام طلوع آفتاب، نور طلایی، سینمایی 4K",
    },
    {
      label: "انیمیشن سه‌بعدی",
      prompt:
        "انیمیشن سه‌بعدی روان با رنگ‌های زنده و نورپردازی نرم استودیویی، حرکت سیال دوربین",
    },
  ],
};

export const QuickPromptChips: FC<{ media: "IMAGE" | "VIDEO" }> = ({
  media,
}) => {
  const navigate = useNavigate();
  const basePath =
    media === "IMAGE"
      ? APP_ROUTES_KEY.generation.image.path
      : APP_ROUTES_KEY.generation.video.path;

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
      {CHIPS_BY_MEDIA[media].map((chip) => (
        <button
          key={chip.label}
          type="button"
          onClick={() => {
            triggerHaptic("selection");
            void navigate(`${basePath}?prompt=${encodeURIComponent(chip.prompt)}`, {
              replace: true,
            });
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-foreground/12 bg-foreground/5 px-3 py-1.5 text-caption font-medium text-foreground/85 transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-foreground"
        >
          <SparklesIcon className="size-3 text-primary" aria-hidden />
          <span>{chip.label}</span>
        </button>
      ))}
    </div>
  );
};
