import { APP_ROUTES_KEY } from "@/app/router/routes";

export type StationId = "image" | "video" | "studio";

export interface CreativeSpark {
  id: string;
  title: string;
  prompt: string;
  tip: string;
}

export const buildPromptRoute = (basePath: string, prompt: string): string =>
  `${basePath}?prompt=${encodeURIComponent(prompt)}`;

export const IMAGE_SPARKS: readonly CreativeSpark[] = [
  {
    id: "perfume",
    title: "عکاسی تبلیغاتی محصول",
    prompt:
      "عکاسی تبلیغاتی از یک بطری عطر شیشه‌ای لوکس روی سنگ مرمر تیره با قطرات آب، نورپردازی استودیویی دراماتیک، جزئیات 8K",
    tip: "ذکر جنس سطح (مرمر) و نوع نور (استودیویی) عکس رو فوری حرفه‌ای می‌کنه.",
  },
  {
    id: "cyber-portrait",
    title: "پرتره سینمایی نئون",
    prompt:
      "پرتره کلوزآپ سینمایی با نور نئون بنفش و فیروزه‌ای، عمق میدان کم، لنز 85mm، بازتاب نور روی چهره",
    tip: "لنز 85mm و عمق میدان کم، پس‌زمینه رو نرم و سوژه رو برجسته می‌کنه.",
  },
  {
    id: "minimal-product",
    title: "پوستر مینیمال برند",
    prompt:
      "طراحی صحنه مینیمال برای معرفی هدفون مدرن روی پلتفرم سنگی کرم‌رنگ، سایه‌های نرم، ترکیب‌بندی مجله‌ای",
    tip: "رنگ پس‌زمینه و سایه نرم برای کاور پست اینستاگرام عالیه.",
  },
];

export const VIDEO_SPARKS: readonly CreativeSpark[] = [
  {
    id: "coffee-video",
    title: "ریلز سینمایی کافه",
    prompt:
      "نمای آهسته و سینمایی از ریختن قهوه داغ در فنجان سرامیکی دست‌ساز با بخار ملایم و نور گرم آفتاب صبحگاهی",
    tip: "کلمات «نمای آهسته» و «بخار ملایم» به مدل می‌گن حرکت رو نرم بسازه.",
  },
  {
    id: "clouds-drone",
    title: "پرواز پهپاد بالای ابرها",
    prompt:
      "حرکت نرم دوربین در ارتفاع بالا بین ابرهای طلایی هنگام غروب آفتاب، نورپردازی حجمی و سینمایی",
    tip: "تعیین حرکت دوربین (پرواز نرم) ویدیو رو طبیعی‌تر می‌کنه.",
  },
  {
    id: "ink-flow",
    title: "حرکت رنگ و جوهر",
    prompt:
      "حرکت آهسته و انتزاعی ترکیب جوهر بنفش و طلایی در آب شفاف، نورپردازی استودیویی با کنتراست بالا",
    tip: "برای پس‌زمینه تیزرها و استوری‌های موشن فوق‌العاده‌ست.",
  },
];

export const STUDIO_HIGHLIGHTS = [
  {
    title: "زیرنویس خودکار فارسی",
    description: "تشخیص خودکار گفتار و تبدیل به تایپوگرافی متحرک کلمه‌به‌کلمه",
  },
  {
    title: "حذف نویز هوش مصنوعی",
    description: "پاک‌سازی صدای محیط و شفاف‌سازی صدای گوینده با یک کلیک",
  },
  {
    title: "خروجی آماده ریلز و شورتس",
    description: "تنظیم قاب عمودی ۹:۱۶، رنگ‌پذیری متن و رندر سریع در مرورگر",
  },
] as const;

export const STATION_ROUTES: Record<StationId, string> = {
  image: APP_ROUTES_KEY.generation.image.path,
  video: APP_ROUTES_KEY.generation.video.path,
  studio: APP_ROUTES_KEY.studio.path,
};
