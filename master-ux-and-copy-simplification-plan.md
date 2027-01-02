# پلن کامل و نهایی بازنگری UI/UX و متن‌های `apps/app` (بر اساس ۷ فاکتور)

> [!IMPORTANT]
> این سند **نسخه کامل و یکپارچه** بررسی تمام صفحات سمت کاربر (`apps/app`، بدون `apps/admin`) است. علاوه بر ۵ فاکتور ساختاری/بصری، دو فاکتور کلیدی مربوط به **متن‌های واقعی `fa.json`** (مرتبط بودن + لحن، و یکپارچگی واژگان) به آن اضافه شده تا دقیقاً مشکل «نامربوط شدن متن‌ها» و «شلوغی اپ» از ریشه حل شود.

---

## ۰. هفت فاکتور استاندارد ممیزی و مبنای هرکدام

| # | فاکتور | مبنای علمی / استاندارد صنعت | سوال کلیدی روی هر صفحه |
| --- | --- | --- | --- |
| **F1** | **تکرار اطلاعات (SSOT & Hick's Law)** | [Laws of UX](https://lawsofux.com/hicks-law/) · Miller's Law (5–7 item cap) | آیا این عدد/اکشن جای دیگری در همین صفحه یا پوسته هست؟ |
| **F2** | **زمان‌بندی فروش (Contextual PLG Upsell)** | SaaS PLG (Canva Effect · Banner Blindness) | آیا این پیام خرید لحظه‌ی نیاز است یا همیشه مزاحم است؟ |
| **F3** | **افشای تدریجی (Progressive Disclosure)** | [NN/g 80% Rule](https://www.nngroup.com/articles/progressive-disclosure/) · Apple Photos / Google Photos | آیا جزئیات فنی/ثانویه در لایه ۱ پخش شده؟ |
| **F4** | **سقف اکشن و داک (Rule of 5)** | Apple Photos (4–5) · iMovie (4) · CapCut (5) · 44×44pt | آیا بیش از ۴–۵ ابزار/دکمه هم‌زمان دیده می‌شود؟ |
| **F5** | **انضباط Liquid Glass** | [Apple HIG Materials](https://developer.apple.com/design/human-interface-guidelines/materials) + بودجه ۳ بلور [`AGENTS.md`](file:///home/attila/Projects/turing/perpix-web/AGENTS.md#L70) | آیا `glass` در لایه محتوا یا تو در تو استفاده شده؟ |
| **F6** | **مرتبط بودن و کوتاهی متن (UX Writing)** | [Apple HIG Writing](https://developer.apple.com/design/human-interface-guidelines/writing) (Clarity > Cleverness) | آیا متن دقیقاً حرف کار کاربر را می‌زند، کوتاه است و لحنش یکدست است؟ |
| **F7** | **یکپارچگی واژگان (Glossary Consistency)** | Apple Style Guide · Ecosystem Terminology | آیا یک مفهوم در کل اپ فقط **یک اسم** دارد؟ |

---

## ۱. واژه‌نامه رسمی پیشنهادی (حل ریشه‌ای F7 در کل اپ)

بررسی واقعی [`fa.json`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/shared/i18n/locales/fa.json) نشان داد برای هر مفهوم اصلی **۳ تا ۵ اسم مختلف** در صفحات مختلف به کار رفته است:

| مفهوم | اسم‌های متناقض فعلی در `fa.json` | ✅ اسم واحد پیشنهادی |
| --- | --- | --- |
| **بخش ویدیو/زیرنویس (`/studio`)** | «استودیو هوشمند» (سایدبار) · «استودیو زیرنویس» (داشبورد) · «استودیو» (تب‌بار) · «ویدیوهای من» (هدر صفحه) · «استودیوی خلاقیت با هوش مصنوعی» (لاگین) | **«استودیو»** (و در عنوان لیست: **«پروژه‌ها»** یا **«ویدیوهای من»** با زیرعنوان کوتاه استودیو) |
| **عکس / تصویر** | «ساخت عکس هوشمند» (سایدبار) · «عکس» (تب‌بار) · «ساخت تصویر» (دکمه داشبورد) · «پروژه تصویری» (`resume`) · «تصویر آماده است» (`result`) | **«عکس»** (در ناوبری، دکمه‌ها و کارت‌ها؛ بدون کلمه تکراری «هوشمند» و بج «AI») |
| **اشتراک / پلن** | «اشتراک من» · «بدون اشتراک» · «پلن‌های زیرنویس» · «پلن زیرنویس» · «تأیید خرید پلن» · «خرید اشتراک» | **«اشتراک»** (یا «پلن» — فقط یکی در کل اپ؛ پیشنهاد: **«اشتراک»** چون فارسی‌تر و شفاف‌تر است) |
| **موجودی / اعتبار / توکن** | «موجودی حساب» · «موجودی کیف پول» · «اعتبارت تمام شده» · «حواست به اعتبارت باشه» · «تاریخچهٔ توکن‌ها» · «مصرف اعتبار» | **«موجودی»** (نام کیف‌پول/عدد) و **«توکن»** (واحد مصرف) — کلمه مبهم «اعتبار» حذف شود |
| **ساخت / تولید / خلق / اثر** | «ساخت» · «تولید تصویر» · «خلق تصویر» · «اثر بعدی» · «اثرت ساخته شد» · «نمای نمایشگاهی» | **«ساخت»** و **«عکس/ویدیو»** (کلمات نمایشگاهی مثل «اثر» و «خلق» برای ابزار کاربردی بی‌ربط‌اند) |
| **حساب کاربر** | «پروفایل من» · «حساب من» · «حساب تو» · «مدیریت حساب» | **«حساب کاربری»** |
| **خطاب به کاربر (لحن)** | همه‌جا «تو» (محاوره‌ای خودمونی)، ولی در `support` = «شما»، در بعضی اکشن‌ها رسمی/اداری («تصویر آماده است»، «استفاده به‌عنوان مرجع») | **یک لحن ثابت در کل اپ:** فارسیِ **ساده، کوتاه، محترم و امروزی** (نه شعاری/کوچه‌بازاری مثل «رفیق» و نه اداری خشک مثل «ترتیب دریافت») |

> [!WARNING]
> **قانون طلایی F6 برای کل اپ:** برچسب `"AI"` و صفت «هوشمند» روی تک‌تک منوها و دکمه‌ها وقتی **کل اپلیکیشن** ابزار AI است، هیچ اطلاعاتی نمی‌دهد و فقط شلوغی می‌سازد.

---

## ۲. بررسی ریز به ریز هر بخش بر اساس تمام ۷ فاکتور

### بخش ۱: پوسته اصلی (Sidebar · Bottom Nav · Phone Menu · PlanCard)
**فایل‌ها:** [`navigation.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/app-layout/components/sidebar/navigation.tsx) · [`plan-card.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/app-layout/components/sidebar/plan-card.tsx) · [`user-profile-menu.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/app-layout/components/sidebar/user-profile-menu.tsx) · [`user-actions.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/app-layout/components/sidebar/user-actions.tsx) · [`edition/web/index.ts`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/app/edition/web/index.ts)

| فاکتور | وضعیت فعلی | اصلاح دقیق |
| --- | --- | --- |
| **F1 (تکرار)** | `planName` در `PlanCard` **و** دکمه `user-profile-menu` **و** هدر منوی بازشو تکرار شده. | فقط در `PlanCard` نشان داده شود؛ دکمه پروفایل فقط نام کاربر / «حساب کاربری». |
| **F2 (Upsell)** | دو دکمه فروش دائمی (`captionPlans` + `coreLabel`) در `PlanCard`. | فقط **۱** دکمه؛ آن هم برای کاربر رایگان یا نزدیک انقضا. |
| **F3 (Disclosure)** | نمایش هم‌زمان نوار پیشرفت (`Progress`)، پلن دوم (`also`), و لیبل‌های اضافه. | ۲ خط ساده: موجودی + نام اشتراک فعال. |
| **F4 (سقف اکشن)** | `PhoneMenu` خوب است؛ `mobile-bottom-nav` ۵ تب ایده‌آل است. | حفظ ۵ تب موبایل. |
| **F5 (Liquid Glass)** | دکمه‌های `variant="glass"` **داخل** سایدبارِ `glass` (`user-actions`, `user-profile-menu`) + glow/سایه روی همه آیکون‌ها. | تغییر به `plain`/`ghost` و `subtle`؛ رنگ/سایه فقط روی آیتم فعال. |
| **F6 (متن)** | منو: «استودیو هوشمند» + بج `AI`، «ساخت عکس هوشمند» + بج `AI`، «ساخت ویدیو هوشمند» + بج `AI`. / «پروفایل من» / «ارتقا و تمدید اشتراک». | حذف بج‌های `AI` و کلمه «هوشمند» ← **«خانه» · «ساخت عکس» · «ساخت ویدیو» · «استودیو» · «گالری» · «API»** (ساده، دقیق، ۱–۲ کلمه). |
| **F7 (واژگان)** | مخلوط «اشتراک من» / «پلن‌های زیرنویس» / «موجودی حساب» / «پروفایل من». | «موجودی» · «اشتراک» · «حساب کاربری». |

---

### بخش ۲: صفحه ورود (`/auth/login`)
**فایل‌ها:** [`login-shell.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/auth/components/login-shell.tsx) · [`auth-flow.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/auth/components/auth-flow.tsx)

| فاکتور | وضعیت فعلی | اصلاح دقیق |
| --- | --- | --- |
| **F1 (تکرار)** | لینک `API و تعرفه‌ها` هم در هیرو و هم زیر کارت فرم. | فقط یک لینک محو در فوتر/هدر دسکتاپ. |
| **F2 (Upsell)** | تبلیغ فیچرها با چیپ‌های متعدد وسط صفحه ورود. | تمرکز ۱۰۰٪ روی ورود. |
| **F3 (Disclosure)** | `AuthProgress` عددی (`01`/`02`) روی مرحله شماره تلفن + بلوک `note` ستاره‌دار. | حذف `01`/`02` در مرحله اول (یا نقطه ساده) و حذف بلوک `note`. |
| **F4 (سقف اکشن)** | فرم خوب است؛ شلوغی از لینک‌های حاشیه‌ای است. | زیر فرم فقط: قوانین · حریم خصوصی · پشتیبانی. |
| **F5 (Liquid Glass)** | کارت فرم `glass` خوب است (روی پس‌زمینه ساده). | بدون تغییر. |
| **F6 (متن)** | **متن‌های شعاری و بی‌ربط:** `eyebrow`: «همه‌چی از یه ایده شروع می‌شه» · `note`: «ایده‌ی بعدی‌ات اینجا جان می‌گیرد.» · `footer`: «فضایی برای ایده‌های تو» · `studio`: «استودیوی خلاقیت با هوش مصنوعی» · `loadingReady`: «همه‌چیز آماده‌ست؛ بریم بسازیم!» | حذف شعارهای تزئینی. فقط عنوان اصلی کوتاه (**«ایده‌ات را بساز»** یا **«ورود به پرپیکس»**) + ۱ جمله توضیح کاربردی واقعی (**«زیرنویس فارسی، عکس و ویدیو با هوش مصنوعی.»**). |
| **F7 (واژگان)** | «استودیو» اینجا به معنی کل اپ است، جای دیگر فقط زیرنویس! | پرپیکس = نام کل محصول؛ استودیو = فقط بخش تدوین/زیرنویس. |

---

### بخش ۳: خانه / داشبورد (`/`)
**فایل‌ها:** [`dashboard-page.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/dashboard/components/dashboard-page.tsx) · [`dashboard-hero-header.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/dashboard/components/dashboard-hero-header.tsx) · [`dashboard-workspaces.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/dashboard/components/dashboard-workspaces.tsx) · [`dashboard-resume.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/dashboard/components/dashboard-resume.tsx) · [`dashboard-files.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/dashboard/components/dashboard-files.tsx)

| فاکتور | وضعیت فعلی | اصلاح دقیق |
| --- | --- | --- |
| **F1 (تکرار)** | `PlanBadges` در هدر، `tokenPill` و `planCta` در کارت‌ها، فرم پرامپت تکراری با `/generation/*`. | حذف `PlanBadges`، `tokenPill` و `planCta` از داشبورد. تبدیل به لانچر تمیز (یا یک پرامپت منفرد). |
| **F2 (Upsell)** | بنر `apiPromo` برای همه + `planCta` دائمی. | حذف `apiPromo` و `planCta`؛ نگه‌داشتن `renewCta` فقط وقتی اشتراک در حال انقضاست. |
| **F3 (Disclosure)** | `eyebrow` بالای بخش‌ها + برچسب «تصویر»/«ویدیو» روی هر ۶ تامبنیل. | حذف `eyebrow`ها و متن روی عکس (فقط آیکون Play روی ویدیو). نمایش ۳–۴ فایل آخر. |
| **F4 (سقف اکشن)** | ۲ کارت پر از دکمه/فرم + بنر API + ادامه کار + ۶ فایل. | فقط: سلام کوتاه · ۳ میان‌بر اصلی (استودیو، عکس، ویدیو) · ادامه آخرین کار (اگر هست) · فایل‌های اخیر. |
| **F5 (Liquid Glass)** | `Button variant="glass"` داخل کارت (`dashboard-workspaces.tsx:203`). | تغییر به `variant="brand"` / `variant="tinted"`. |
| **F6 (متن)** | **خیلی بی‌ربط/شعاری:** `defaultName`: **«رفیق»** · `smartTitle`: **«وقت ایده‌های شبانه»**، **«آخر هفته، وقت ساختن»**، **«ادامه بده، عالیه»**، **«گالریت پر از خروجی‌های خوبه»** · `resume.image`: «بازگشت به آخرین پروژه تصویری» · `apiPromo.description`: «بدون کارت بین‌المللی»! | • بدون نام: فقط **«سلام»** (نه «رفیق»!) <br>• `smartTitle`: حذف پیام‌های انگیزشی/زمانی. فقط وقتی **اطلاعات واقعی** هست نشان بده (در حال ساخت / خطا / اشتراک رو به انقضا / موجودی کم). <br>• `resume`: «ادامه آخرین عکس» / «ادامه آخرین ویدیو». |
| **F7 (واژگان)** | «استودیو زیرنویس» + «ساخت تصویر» + «پروژه تصویری» + «اعتبارت تمام شده» + «توکن» + «پلن زیرنویس». | یکدست: «استودیو»، «عکس»، «ویدیو»، «موجودی»، «اشتراک». |

---

### بخش ۴: استودیوی تولید عکس و ویدیو (`/generation/image`, `/generation/video`, `/:chatId`)
**فایل‌ها:** [`studio-intro.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/generation/studio/components/studio-intro.tsx) · [`composer-header.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/generation/studio/components/composer-header.tsx) · [`composer-chips.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/generation/studio/components/composer-chips.tsx) · [`result-card.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/generation/image/components/result-card.tsx) · [`video-result.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/generation/studio/components/video-result.tsx)

| فاکتور | وضعیت فعلی | اصلاح دقیق |
| --- | --- | --- |
| **F1 (تکرار)** | `MediaSwitch` داخل کامپوزر با تب‌بار/سایدبار تکراری است. | بررسی حذف `MediaSwitch` از هدر کامپوزر. |
| **F2 (Upsell)** | `PlanNudge` روی `StudioIntro` (قبل از اولین خروجی!) ظاهر می‌شود. | حذف از `StudioIntro`؛ حفظ بعد از اولین نتیجه (با بستن ۱ هفته‌ای). |
| **F3 (Disclosure)** | ۸ کنترل در `ComposerChips` (شامل `GenerationRulesDialog`) + `hint` زیر همه قالب‌ها + بج نسبت/رزولوشن بالای نتیجه. | ۲–۳ چیپ اصلی روی سطح ۱؛ بقیه + قوانین داخل شیت تنظیمات؛ قالب‌ها تک‌خطی (بدون `hint`)؛ حذف هدر/بج‌های بالای عکس. |
| **F4 (سقف اکشن)** | ۵ دکمه زیر هر تصویر و هر ویدیو. | **۲ دکمه اصلی** (`تبدیل به ویدیو`/`مرجع` برای عکس؛ `افزودن زیرنویس`/`ساخت مجدد` برای ویدیو) + منوی `•••`. |
| **F5 (Liquid Glass)** | مناسب (کامپوزر شناور لایه کنترل است). | حفظ. |
| **F6 (متن)** | • `camera.description`: **«این جمله موقع ساخت به آخر متنت اضافه می‌شه.»** (لو دادن پیاده‌سازی داخلی!) <br>• `next.captions`: «زیرنویس فارسی بذار» vs `animateToVideo`: «ویدیوش کن» vs `result`: **«تصویر آماده است»** vs `useAsReference`: **«استفاده به‌عنوان مرجع»** (پرش لحن شدید!) <br>• `again.label`: «یکی دیگه» (خیلی خودمونی/مبهم). | • حذف توضیح فنی دوربین؛ فقط «حرکت دوربین». <br>• یکدست کردن دکمه‌های نتیجه: **«تبدیل به ویدیو» · «عکس مرجع» · «مقایسه» · «ویرایش» · «ساخت دوباره»**. <br>• پیام وضعیت خالی کوتاه‌تر: **«توضیح بده چه عکسی می‌خوای»**. |
| **F7 (واژگان)** | «عکس» و «تصویر» قاطی در همین یک صفحه! | همه‌جا «عکس» (یا همه‌جا «تصویر»). |

---

### بخش ۵: گالری (`/gallery`)
**فایل‌ها:** [`gallery-header.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/gallery/components/gallery-header.tsx) · [`gallery-toolbar.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/gallery/components/gallery-toolbar.tsx) · [`gallery-file-card.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/gallery/components/gallery-file-card.tsx) · [`file-facts.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/file-manager/components/file-facts.tsx)

| فاکتور | وضعیت فعلی | اصلاح دقیق |
| --- | --- | --- |
| **F1 (تکرار)** | دکمه «یه چیز تازه بساز» در هدر گالری که کاربر را به `/` می‌فرستد! | حذف دکمه «ساخت» از هدر گالری. |
| **F2 (Upsell)** | ندارد (✅ خوب). | — |
| **F3 (Disclosure)** | نام فایل/UUID، نوع فایل، دانلود/حذف و `FileFacts` روی **همه‌ی** کارت‌های گرید. | تامبنیل تمام‌کادر سبک Apple Photos؛ دانلود/حذف/`FileFacts` داخل `GalleryViewer` (یا هاور دسکتاپ). |
| **F4 (سقف اکشن)** | تولبار (فیلتر + جستجو + مرتب‌سازی + نما) + ۲ اکشن روی هر کارت. | تولبار: فیلتر + جستجو + دکمه `SlidersHorizontal` برای مرتب‌سازی/نما. |
| **F5 (Liquid Glass)** | کارت بزرگ هدر + انیمیشن `GalleryBrandEntrance` (`w-56`) + تولبار sticky `glass`. | حذف کارت هدر و انیمیشن تزئینی؛ هدر ساده `PageHeader`. |
| **F6 (متن)** | **فاجعه UX Writing در گالری:** <br>• `eyebrow`: «آرشیو خلاقیت تو» <br>• `title`: **«اینجا همهٔ ساخته‌هاته»** (فایل‌های آپلودی/صوتی هم اینجاست!) <br>• `description`: «...و برو سراغ ایدهٔ بعدی» (بی‌ربط به گالری!) <br>• `exhibition`: **«نمای نمایشگاهی»** <br>• `original`: **«ترتیب دریافت»** (ترجمه خام!) <br>• `size`: **«حجم بیشتر»** <br>• `next`/`previous`: **«اثر بعدی» / «اثر قبلی»**! <br>• `loadMore`: **«نمایش آثار بیشتر»**! | • عنوان: **«گالری»** (حذف eyebrow و description) <br>• نماها: **«بزرگ» / «فشرده»** (نه «نمایشگاهی»!) <br>• مرتب‌سازی: **«جدیدترین» · «نام» · «حجم»** <br>• نمایشگر: **«قبلی» / «بعدی»** (نه «اثر قبلی»!) <br>• لود بیشتر: **«نمایش بیشتر»** |
| **F7 (واژگان)** | «اثر» / «ساخته‌ها» / «فایل» هم‌زمان در یک فایل! | همه‌جا **«فایل»** (یا «عکس/ویدیو» بر اساس نوع). |

---

### بخش ۶: خانه استودیو (`/studio`)
**فایل‌ها:** [`studio-home.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/studio/components/studio-home.tsx) · [`design-card.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/studio/components/design-card.tsx) · [`home-screen-notice.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/studio/components/home-screen-notice.tsx)

| فاکتور | وضعیت فعلی | اصلاح دقیق |
| --- | --- | --- |
| **F1 (تکرار)** | خوب است. | — |
| **F2 (Upsell)** | ندارد (✅ عالی). | — |
| **F3 (Disclosure)** | بنر طولانی iOS (`homeScreen`) بالای لیست. | کوتاه کردن متن بنر iOS به ۱ جمله + دکمه. |
| **F4 (سقف اکشن)** | ۳ دکمه در هدر (کیت برند، تنظیمات، ویدیوی جدید). | ۱ دکمه اصلی (`ویدیوی جدید`) + منوی تنظیمات/برند. |
| **F5 (Liquid Glass)** | تمیز و مطابق HIG. | حفظ. |
| **F6 (متن)** | **خیلی خوب است!** («ویدیوهای من»، «ویرایش»، «تغییر نام»، «حذف» — شفاف و مرتبط). فقط `homeScreen.body` دو جمله‌ی فنی طولانی است. | کوتاه کردن توضیح `homeScreen` به ۱ جمله ساده: «برای اینکه آیفون ویدیوهایت را پاک نکند، برنامه را به صفحه اصلی اضافه کن.» |
| **F7 (واژگان)** | یکدست (فقط هماهنگی اسم «استودیو» در سایدبار با «ویدیوهای من» اینجا). | عنوان سایدبار: «استودیو»، عنوان صفحه: «ویدیوهای من» (واضح است). |

---

### بخش ۷: ویرایشگر استودیو (`/studio/:designUuid`)
**فایل‌ها:** [`design-editor.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/studio/components/design-editor.tsx) · [`design-dock.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/studio/components/design-dock.tsx) · [`collapsed-transport.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/studio/components/collapsed-transport.tsx) · [`export-panel.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/studio/components/export-panel.tsx)

| فاکتور | وضعیت فعلی | اصلاح دقیق |
| --- | --- | --- |
| **F1 (تکرار)** | `Text` / `Brand` / `Card` هم در داک و هم داخل `+ افزودن`. | انتقال به `+ افزودن`. |
| **F2 (Upsell)** | `SubscriptionNudge` پس از ساخت زیرنویس + `ExportPanel` (✅ هر دو PLG درست). | حفظ. |
| **F3 (Disclosure)** | `ExportPanel` با آکاردئون بسته (✅ الگوی طلایی پروژه). | حفظ و الگوگیری در بقیه صفحات. |
| **F4 (سقف اکشن)** | **۸–۹ ابزار در `DesignDock` با اسکرول افقی موبایل!** | **سقف ۵ دکمه ثابت بدون اسکرول:** `زیرنویس/استایل` · `برش` · `صدا` · `+ افزودن` · `ویرایش`. |
| **F5 (Liquid Glass)** | چندین دکمه `variant="glass"` داخل `collapsed-transport` (شیشه روی شیشه!) و شیت‌های `caption-edit-panel`, `save-style-form`, `templates-tab`, `term-form`, `quota/*`. | تغییر همه دکمه‌های داخلی به `subtle`/`tinted`/`brand`. |
| **F6 (متن)** | **خیلی کاربردی و شفاف است** (مثال خوب برای کل اپ!). | حفظ. |
| **F7 (واژگان)** | هماهنگ. | حفظ. |

---

### بخش ۸: بخش توسعه‌دهندگان (`/developers/*` و `/api`)
**فایل‌ها:** [`developers-page.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/developers/components/developers-page.tsx) · [`connections-panel.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/developers/components/connections/connections-panel.tsx) · [`usage-panel.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/developers/components/usage/usage-panel.tsx) · [`copy-button.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/developers/components/copy-button.tsx)

| فاکتور | وضعیت فعلی | اصلاح دقیق |
| --- | --- | --- |
| **F1 (تکرار)** | موجودی دلار + تومان در هدر + `todaySpent` در تب اتصال‌ها + همان عدد در تب مصرف. | در هدر فقط مبلغ اصلی؛ مصرف فقط در تب `مصرف`. |
| **F2 (Upsell)** | `custom-key-dialog` در لحظه نیت (✅ خوب). | حفظ. |
| **F3 (Disclosure)** | ۶ بلوک پشت سر هم در `UsagePanel` (شامل ۲ breakdown و `RequestLog`). | پیش‌فرض: خلاصه + نمودار؛ `Breakdown` و `RequestLog` در آکاردئون. |
| **F4 (سقف اکشن)** | ۴ تب مناسب است. | حفظ. |
| **F5 (Liquid Glass)** | `CopyButton` پیش‌فرض `variant="glass"` است و روی همه بلاک‌های کد/کارت بلور می‌سازد! | تغییر پیش‌فرض `CopyButton` به `variant="subtle"` یا `variant="ghost"`. |
| **F6 (متن)** | `connections`: خوب و کاربردی. اما `public.heroDescription` سنگین و ترکیبی از ۶ اصطلاح است (`failover خودکار`، `تعرفه دلاری به ازای هر ۱ میلیون توکن`، `پرداخت ریالی`). | کوتاه‌تر و دوخطی: «Claude Code، Cursor و SDKهای OpenAI/Anthropic را با یک کلید و پرداخت ریالی وصل کن.» |
| **F7 (واژگان)** | `navLabel` خوب است («API و توسعه‌دهندگان») — در سایدبار کوتاه شود به «API». | هماهنگ‌سازی «موجودی». |

---

### بخش ۹: پروفایل، تنظیمات و صفحات مالی (`/profile/*`)
**فایل‌ها:** [`layout.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/pages/profile/layout.tsx) · [`profile-settings-page.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/user/components/settings/profile-settings-page.tsx) · [`payment-history-page.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/payment/components/history/payment-history-page.tsx) · [`wallet-transactions-page.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/wallet/components/transactions/wallet-transactions-page.tsx)

| فاکتور | وضعیت فعلی | اصلاح دقیق |
| --- | --- | --- |
| **F1 (تکرار)** | `PageHeader` پروفایل + `ProfileTabs` + `FinancePageHeader` (عنوان دوباره!) + بج تعداد. | حذف `FinancePageHeader` تکراری؛ در تب کیف‌پول فقط یک ردیف `[موجودی] [شارژ]`. |
| **F2 (Upsell)** | قفل `Obsidian` فقط موقع کلیک (✅ الگوی طلایی PLG). | حفظ. |
| **F3 (Disclosure)** | ۳ کارت KPI بزرگ (`PaymentSummary` / `WalletSummary`) بالای لیست تراکنش‌ها که فقط جمع همین صفحه را نشان می‌دهند! | حذف ۳ کارت در موبایل (یا جمع به ۱ خط خلاصه) تا اولین تراکنش بالای fold دیده شود. |
| **F4 (سقف اکشن)** | ۳ تب خوب است؛ فرم تنظیمات عالی است. | حفظ. |
| **F5 (Liquid Glass)** | `ProfileHeader` کارت سنگین است؛ بقیه خوب است. | سبک‌تر کردن `ProfileHeader`. |
| **F6 (متن)** | **خیلی بی‌ربط به یک صفحه مالی:** <br>• `paymentsTitle`: **«همهٔ پرداخت‌هات یه‌جا»** <br>• `walletTitle`: **«حواست به اعتبارت باشه»** <br>• `walletArt`: **«اعتبار ایده‌های بعدیت»** <br>• `resultCount`: **«X رکورد در این نما»** (ترجمه ماشینی `records in this view`!) <br>• `pageScope`: «خلاصه و فیلترها فقط اطلاعات همین صفحه رو نشون می‌دن.» (نشان‌دهنده ضعف طراحی خلاصه!) | • عنوان تب‌ها: **«پرداخت‌ها»** و **«کیف پول»** <br>• زیرعنوان‌ها: حذف (یا حداکثر ۱ جمله کوتاه خنثی) <br>• شمارش: **«X پرداخت» / «X تراکنش»** (نه «رکورد در این نما»!) <br>• اگر خلاصه‌ای فقط مال صفحه جاری است، بهتر است اصلاً نباشد تا کاربر را گمراه نکند. |
| **F7 (واژگان)** | مخلوط «اعتبار» / «توکن» / «کیف پول» / «موجودی» / «رکورد». | یکدست: «موجودی» (تومان/توکن) و «تراکنش» / «پرداخت». |

---

### بخش ۱۰: قیمت‌گذاری، چک‌اوت، نتیجه پرداخت و پشتیبانی
**فایل‌ها:** [`pricing-plan-card.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/pricing/components/pricing-plan-card.tsx) · [`checkout-page.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/pricing/components/checkout-page.tsx) · [`payment-result-page.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/payment/components/payment-result-page.tsx) · [`support-chat.tsx`](file:///home/attila/Projects/turing/perpix-web/apps/app/src/features/support/components/support-chat.tsx)

| فاکتور | وضعیت فعلی | اصلاح دقیق |
| --- | --- | --- |
| **F1–F5** | `PaymentResultPage` و `SupportChat` عالی و مینیمال هستند. مشکل اصلی فقط در شلوغی `PricingPlanCard` است (خط `level` + دو بج هم‌زمان + پاراگراف توضیح + دو بلوک `gift` و `TokenWorth`). | در `PricingPlanCard`: حذف خط `level`، حداکثر ۱ بج (فعلی بر پیشنهادی اولویت دارد)، ادغام `gift` و `TokenWorth` در یک خط. |
| **F6 (متن)** | • `support`: «شما» (رسمی) در کنار «پیامت رو بنویس» و «سؤال یا مشکلت رو بنویس» (محاوره‌ای) — در **یک صفحه!** <br>• `checkout.title`: «تأیید خرید پلن». | • یکدست‌سازی `support` (`شما` → منطبق با لحن کل اپ) <br>• `checkout.title`: «تأیید خرید اشتراک». |
| **F7 (واژگان)** | «پلن» در چک‌اوت و سایدبار، «اشتراک» در پرداخت‌ها. | همه‌جا «اشتراک». |

---

## ۳. نقشه راه اجرایی کامل (۴ فاز)

```mermaid
flowchart LR
  P0["فاز ۰: واژه‌نامه و متن‌ها<br/>(fa.json — کمترین ریسک، بیشترین وضوح)"] --> P1["فاز ۱: پوسته + داشبورد + گالری + داک"]
  P1 --> P2["فاز ۲: استودیو تولید + لاگین + حذف glass اضافه"]
  P2 --> P3["فاز ۳: مالی + توسعه‌دهندگان + قیمت‌گذاری + QA"]
```

1. **فاز ۰ — اصلاح متن‌ها و واژه‌نامه در `fa.json` (فوق‌العاده کم‌ریسک و پُراثر):**
   - پاک‌سازی کلیدهای بی‌ربط/شعاری در `pages.gallery.studio`، `pages.root.dashboard.welcome`، `pages.profile.finance`، `pages.auth.login.visual`، `pages.app.layout.sidebar.menu` و `pages.generation.studio`.
   - یکدست‌سازی تمام اصطلاحات بر اساس جدول واژه‌نامه بخش ۱ (`اشتراک` / `موجودی` / `توکن` / `عکس` / `استودیو` / `فایل` / حذف `AI` و `هوشمند` و `رفیق` و `اثر` و `نمایشگاهی` و `رکورد`).
2. **فاز ۱ — بیشترین اثر روی حس سادگی:**
   - بازطراحی `PlanCard` سایدبار (۱ خط موجودی + ۱ خط اشتراک + حداکثر ۱ CTA) و حذف تکرار `planName` در `user-profile-menu`.
   - پاک‌سازی داشبورد (`PlanBadges`، `tokenPill`، `planCta`، `apiPromo`، `eyebrow`، برچسب تامبنیل).
   - بازطراحی گالری (حذف کارت بزرگ هدر + `GalleryBrandEntrance` + متن/`FileFacts` زیر کارت‌ها؛ انتقال به `GalleryViewer`).
   - کوچک‌کردن `DesignDock` به ۵ ابزار ثابت بدون اسکرول افقی موبایل.
3. **فاز ۲ — مسیرهای خلق محتوا + قانون Liquid Glass:**
   - خلوت‌کردن `StudioIntro` (حذف `PlanNudge` و `hint`ها)، `ComposerChips` (انتقال قوانین و گزینه‌های پیشرفته به شیت) و اکشن‌های `ImageResultCard`/`VideoResult` (۲ دکمه + `•••`).
   - خلوت‌کردن `LoginShell` (حذف لینک تکراری API، بلوک `note` و `01`/`02` در مرحله اول).
   - تبدیل تمام `Button variant="glass"` داخل لایه محتوا (`dashboard-workspaces`, `copy-button`, `collapsed-transport`, `user-actions`, `user-profile-menu`, شیت‌های کپشن) به `subtle`/`tinted`/`brand`.
4. **فاز ۳ — صفحات مدیریت و QA نهایی:**
   - ساده‌سازی `/profile/payments` و `/profile/wallet-transactions` (حذف هدر تکراری و ۳ کارت KPI در موبایل).
   - ساده‌سازی `/developers/usage` (آکاردئون برای Breakdown/RequestLog) و `PricingPlanCard`.
   - بررسی بودجه ۳ لایه بلور، تست‌های RTL، موبایل/دسکتاپ و به‌روزرسانی تست‌های مرتبط.

---

## ۴. اگر تایید کنید، قدم بعدی
دو گزینه تمیز داریم:
- **گزینه الف (سریع‌ترین اثر ملموس):** اول **فاز ۰ (اصلاح کامل متن‌های بی‌ربط و یکدست‌سازی واژه‌نامه در `fa.json`)** را انجام بدهیم و بعد برویم سراغ **فاز ۱**.
- **گزینه ب:** فاز ۰ + فاز ۱ را با هم صفحه به صفحه پیاده‌سازی کنیم (شروع از سایدبار و داشبورد).

کدام رو ترجیح می‌دید و روی واژه‌نامه بخش ۱ (به‌خصوص انتخاب بین **«اشتراک»/«پلن»** و **«عکس»/«تصویر»** و حذف **پرامپت داخل داشبورد** و **`apiPromo`**) نظرتون چیه؟
