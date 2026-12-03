# وضعیت بازسازی فرانت PerPix

> به‌روزرسانی: ۱۰ نوامبر ۲۰۲۶ · قواعد پایدار معماری در `docs/agent-guides/FRONTEND_ARCHITECTURE_FULL.md` هستند. این فایل فقط وضعیت کار جاری است و با پیشرفت کار به‌روز یا حذف می‌شود.

## کارهای ادغام‌شده در `main`

این کامیت‌ها از برنچ `fix/generation-failed-request-inputs` با fast-forward وارد `main` شده‌اند. آن برنچ دیگر جداگانه وجود ندارد.

| کامیت     | خلاصه                                                                                                                      |
| --------- | -------------------------------------------------------------------------------------------------------------------------- |
| `563a975` | حذف پکیج‌های بی‌استفاده (three و وابسته‌ها، universal-cookie)، حذف قابلیت بی‌استفاده‌ی جایگزینی فایل، کلیدهای ترجمه‌ی یتیم |
| `d86d72a` | هماهنگی با بک‌اند: حدس mode مثل `resolve_mode`، حذف `include_cost`، چک بدهی کیف پول و کد 1802، `SUCCESS` نهایی             |
| `4dbbea4` | حذف کد مرده: ۲۳ فایل بی‌استفاده، exportها، مسیر بی‌استفاده‌ی «پرامپت اولیه»، ۱۵ کلید ترجمه                                 |
| `94b5a1e` | رفع باگ‌های باقی‌مانده‌ی گفتگو و پخش ویدیو                                                                                 |
| `c294734` | رفع باگ‌های وضعیت گفتگو، فرم و تایم‌لاین (از جمله درخواست‌های بی‌پایان بعد از هر ساخت)                                     |
| `84badaa` | راهنمای شارژ کیف پول بعد از خرید اشتراک                                                                                    |
| `892d814` | حفظ همه‌ی ورودی‌ها (رفرنس، تنظیمات) هنگام retry و بعد از شکست                                                              |

## کار refactor که در این ریپو پیدا نمی‌شود

برنچ `refactor/separate-logic-from-ui` در worktree `../perpix-app-refactor` ساخته شده بود. نه برنچ، نه worktree و نه کامیت‌های زیر در این ریپو (محلی یا remote) وجود ندارند. اگر روی سیستم دیگری است باید push شود، وگرنه کار از نو انجام می‌شود.

| کامیت     | خلاصه                                                                                                                 | وضعیت گزارش‌شده                  |
| --------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `22d9450` | providerهای رویداد (`ai-task-events`، `payment`) فقط یک هوک صدا می‌زنند؛ منطق به `model/` و `hooks/` رفت              | tsc و lint تمیز                  |
| `7508fe5` | شکستن `generation/hooks/model.ts` و `generation-page.ts`؛ قواعد گفتگو در `model/conversation-messages.ts` با تست      | tsc و lint تمیز، ۱۵ تست واحد پاس |
| `10994c5` | انتقال فایل‌های جابه‌جا: `use-account-widget`، `account-activity`، `file-media`، `neural-network`، `use-video-output` | tsc و lint تمیز                  |
| `7e3d349` | منطق `file-field.tsx` به `useFileField`                                                                               | ۱۲ خطای ESLint                   |

درس `7e3d349` برای انجام دوباره: قاعده‌ی `react-hooks` خطای «Cannot access refs during render» می‌دهد اگر `containerRef` داخل آبجکت برگشتی هوک باشد و کامپوننت آن را در render بخواند. ref را در خود کامپوننت بساز (`useRef`) و به `useFileField` پاس بده.

## مشکلات باز

1. **۴۰ تست e2e در baseline شکست خورده‌اند** (تا تست ۲۸۳ از ۶۷۲، قبل از ادغام در `main`). هنوز بررسی نشده‌اند. بعضی (`generation-history*`، `image-conversation`، `generation-video-prompt-box`، `dynamic-config-schema`) کدی را لمس می‌کنند که در همین دوره عوض شده، پس ممکن است از تغییرات جدید باشند.

   | فایل تست                                                                                                                                                                        | تعداد شکست |
   | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
   | `sidebar-install-accessibility.spec.ts`                                                                                                                                         | ۱۰         |
   | `login-hero-motion.spec.ts`                                                                                                                                                     | ۷          |
   | `release-readiness.spec.ts`                                                                                                                                                     | ۶          |
   | `media-preview-actions.spec.ts`                                                                                                                                                 | ۴          |
   | `generation-history-recovery.spec.ts`                                                                                                                                           | ۴          |
   | `profile-settings.spec.ts`                                                                                                                                                      | ۳          |
   | `generation-history.spec.ts`                                                                                                                                                    | ۳          |
   | `image-settings.spec.ts`                                                                                                                                                        | ۲          |
   | بقیه (هر کدام ۱): `support-chat-provider`، `production-bundle`، `number`، `image-conversation`، `generation-video-prompt-box`، `dynamic-config-schema`، `animation-performance` | ۷          |

2. **`shared` از `features` import می‌کند** در پنج فایل. فهرست و جهت اصلاح در بخش ۱ سند معماری است.
3. **چرخه در تست‌ها:** `file-manager/_tests/harness.tsx` از `media-uploader` import می‌کند.

## Studio v2 (شاخه‌ی `chore/monorepo`، دسامبر ۲۰۲۶)

معماری و فازها در `docs/agent-guides/STUDIO_V2_PERFORMANCE.md` است. اینجا فقط وضعیت کار:

| کامیت | خلاصه |
| --- | --- |
| `f254767d` | تایم‌لاین طرح خالی، undo/redo با Jotai و immer، export ویدیو در worker (comlink و mediabunny) |
| `b16f977b` | شیء متن (راست‌چین، شکست خط روی canvas)، لود فونت در worker، فرمان‌های AI (`DesignCommand`) |
| `f3cbe0bf` | export با webm جایگزین می‌شود اگر mp4 ساخته نشود |
| `02534a2d` | تست Playwright افزودن و بزرگ‌کردن متن |

- **راستی‌آزمایی انجام‌شده (۲ دسامبر ۲۰۲۶):** `tsc` تمیز، ۱۴ تست واحد پاس، `pnpm build` موفق. ۳۲ تست قبلی Playwright در یک اجرا در chromium پاس شدند و تست جدید export جداگانه دوبار پاس شد. export یک mp4/h264 با اندازه‌ی 1080×1350 و ۵ ثانیه ساخت، و در حین آن هیچ long task بالای ۵۰ms روی main thread نبود. متن فارسی در فریم export راست‌چین و هم‌شکل ادیتور است، پس فونت `Dastkhat` در worker لود می‌شود.
- **باگ پیدا و رفع‌شده:** تایپ `ObjectPainter` در هیچ کامیتی به `objects/base.ts` اضافه نشده بود و `tsc` ۷ خطا می‌داد. حالا تعریف شده.
- **راستی‌آزمایی انجام‌نشده:** webkit (باینری مرورگرش با نسخه‌ی Playwright نمی‌خواند)، export روی موبایل، و درستی export وقتی H.264 نیست (مسیر webm فقط با کد پوشش دارد). مرورگر نسخه‌ی ۱۲۵۵ chromium دانلود نشد (شبکه)، پس تست‌ها با باینری ۱۲۴۸ اجرا شدند.
- **ریفکتور `timeline-tracks.tsx` (۸۴۸ → ۲۱۴ خط، بدون تغییر رفتار):** ثابت‌ها در `model/timeline-style.ts`، نقاشی در `timeline-ruler.tsx`، `clip-row.tsx`، `clip-list.tsx`، `timeline-stages.tsx`، و منطق در هوک‌های `use-element-width`، `use-timeline-zoom` (zoom و pinch)، `use-timeline-drags` (کشیدن clip و playhead)، `use-playhead-nodes` و `use-row-window`. هر ۳۳ تست Playwright پاس است و دو eslint-disable و دو وارنینگ `react(refs)` این فایل برداشته شد.
- **فاز ۱ انجام شد (۳ دسامبر ۲۰۲۶):** انیمیشن ورود/خروج با preset (`model/animation/`)، `opacity`، `fps` و مهاجرت نسخه‌ی اسکیما (نسخه ۲)، پنل انیمیشن، فرمان `animate`، و بلاک‌کردن طرح با نسخه‌ی جدیدتر. ۱۳ تست واحد و ۳ تست e2e تازه، ۳۳ تست قبلی هم سبز؛ `tsc` و `pnpm build` تمیز. جزئیات: `agent-guides/STUDIO_V2_IMPLEMENTATION.md`.
- **فاز ۲ انجام شد (۳ دسامبر ۲۰۲۶):** داده‌ی محلی Studio v2 حالا در `storage/` است:
  - دیتابیس `perpix-studio` با durability آرام.
  - کلیدهایی که هر کدام به یک طرح تعلق دارند.
  - `localStore` به‌عنوان تنها لایه‌ی دسترسی.
  - برنامه‌ی پاک‌سازی خالص با ۹ قاعده و اجراکننده‌ی آن با Web Lock. پاک‌سازی با این‌ها اجرا می‌شود: بارگذاری فهرست، حذف طرح و خروج از حساب.
  - پیش‌نویس ذخیره‌نشده که بعد از reload برمی‌گردد.
  - دفتر منابع (`services/resource-ledger.ts`) با تست نشت.

  P2-08 (شیء تصویر) هنوز منتظر تصمیم محصول است.
- **فاز ۳ انجام شد (۳ دسامبر ۲۰۲۶):**
  - **بنچمارک (`_tests/render-benchmark.spec.ts`):** با ۱۲۰ فریم روی chromium دسکتاپ، p95 برای ۴K با ۵۰ شیء ≈ ۱۲ms شد. این از گیت G3 (۶.۵ms) بیشتر است، پس لایه‌ی ثابت ساخته شد.
  - **لایه‌ی ثابت (`renderer/document-painter.ts`):** کاغذ و اشیای ثابت زیرین یک‌بار کشیده می‌شوند و در کش دوخانه‌ای می‌مانند. خروجی آن پیکسل‌به‌پیکسل با `paintDocument` یکی است.
  - **آستانه:** لایه فقط از ۱۶ شیء ثابت به بالا ساخته می‌شود، چون کپی‌کردن یک تصویر 4K تقریباً هم‌هزینه‌ی کشیدن حدود ده شیء است.
  - **نتیجه‌ی بنچمارک (p95، ۴K):** با ۲۰۰ شیء از حدود ۳۳–۴۱ms به حدود ۱۰–۱۴ms رسید. با ۵۰ شیء فرق در حد نویز است (۱۰–۱۲ms). در 1080×1920 با ۲۰۰ شیء از حدود ۸ms به حدود ۳ms رسید. این عددها روی دسکتاپ گرفته شده‌اند؛ اندازه‌گیری روی گوشی در فاز ۴الف است.
  - **کجا استفاده می‌شود:** `workers/export-video.ts` از همین painter استفاده می‌کند و `render-frame` بدون تغییر ماند.
  - **هم‌شکلی آیکن:** کشیدن آیکن در ادیتور و در export با `_tests/render-parity.spec.ts` تست شد و یکی است.
- **فاز ۴الف، بخش کد انجام شد (۳ دسامبر ۲۰۲۶). اجرا روی گوشی مانده است:**
  - **صفحه‌ی spike:** صفحه‌ی `/studio-v2/_spike` فقط در dev ساخته می‌شود. هر آزمایش تابع جداگانه‌ای در `export/spike/*.ts` است و همه در worker `workers/spike.worker.ts` اجرا می‌شوند. صفحه نتیجه را به شکل JSON قابل‌کپی نشان می‌دهد.
  - **پیش‌کار ۴ب:** `export/tiers.ts` (P4b-02) زودتر ساخته شد، چون spike جدول `TIERS` را لازم دارد. تست آن `_tests/tiers.spec.ts` است.
  - **کلیدهای تازه:** کلید سراسری `spike-*` به `keys.ts` اضافه شد تا spike هم فقط از `localStore` بنویسد.
  - **تست دود:** `_tests/export-spike.spec.ts` روی Chromium دسکتاپ نشان می‌دهد آزمایش‌ها اجرا می‌شوند.
  - **قدم بعد:** اجرای spike روی ۵ دستگاه و ثبت عددها در `docs/agent-guides/STUDIO_V2_SPIKE_RESULTS.md` کار انسان است. فاز ۴ب تا پر شدن گیت‌ها شروع نمی‌شود.
- **فاز ۵، کارهایی که بدون تصمیم و backend شدنی بود (۳ دسامبر ۲۰۲۶):**
  - **P5-04 (`rbush`) رد شد:** `_tests/snap-benchmark.spec.ts` اجرای `snapBounds` با ۵۰۰ هدف و ۲۰۰۰ حرکت را اندازه گرفت. p95 بین ۰.۵۶ و ۰.۷۴ms بود که زیر گیت ۲ms است. این عدد از دسکتاپ است؛ اگر گوشی حدود ۳ برابر کندتر باشد، هنوز زیر گیت می‌ماند.
  - **P5-01 (کپشن):** یادداشت تحقیق زیر همان بند در `STUDIO_V2_IMPLEMENTATION.md` نوشته شد. پیشنهاد این است که کپشن یک لایه‌ی بالای اشیا باشد، نه یک شیء، چون `ObjectPainter` زمان و اندازه‌ی فریم را نمی‌گیرد. تا تأیید کاربر کدی نوشته نمی‌شود.
  - **P5-02 (دستیار AI):** منتظر endpoint در backend است.
  - **P5-03 (`@use-gesture`):** به اجازه‌ی نصب نیاز دارد.
  - **P5-05 (حذف پس‌زمینه):** به P2-08 و تصمیم محصول وابسته است.
- **منتظر backend:** thumbnail کارت‌ها (فیلد `document` در `designSummarySchema`)، adapter و UI پرامپت AI (`DesignAssistant`)، autosave با `PATCH`.
- **عمداً انجام نشده:** `rbush` (اندازه‌گیری گفت لازم نیست)، `harfbuzzjs`، ویرایش درجای متن، `culori`، صدا در export.
- تغییر `design-page.tsx` (آیکون خانه به‌جای فلش برگشت) در working tree است و از این کار نیست؛ کلاس `ltr:rotate-180` روی آن دیگر معنایی ندارد.

## کارهای باقی‌مانده به ترتیب اولویت

1. پیدا کردن و push کردن برنچ refactor، یا تصمیم به انجام دوباره‌ی آن.
2. baseline کامل روی `main` و دسته‌بندی هر ۴۰ شکست (و هر شکست جدید): قدیمی، ناشی از تغییرات این دوره، یا ناپایدار. شکست‌های ناشی از تغییرات این دوره قبل از هر کار دیگری رفع شوند.
3. جدا کردن منطق از کامپوننت‌هایی که منطق داده دارند:
   - `ai-task-events/components/ai-task-events-provider.tsx` و provider رویداد `payment`
   - `app-layout/components/sidebar/history.tsx`
   - `auth/components/login-form.tsx` و `challenge-start-form.tsx`
   - `app/app.tsx`
   - `shared/components/media-preview-item.tsx`
   - `media-uploader/components/video-preview-button.tsx` و `audio-preview-button.tsx`
   - `generation/video/components/reference-board.tsx` و `studio-footer.tsx`
   - `dynamic-config/components/setting-help-popover.tsx`
   - `payment/components/payment-redirect-controls.tsx`

   کامپوننت‌هایی که فقط effect بصری دارند (`editor-ruler-layer`، `image-crop-overlay`، `dashboard-scroll-companion`) مجازند و دست نمی‌خورند.

4. شکستن فایل‌های بزرگ:
   - `generation/hooks/model.ts` (۳۷۵ خط) و `generation/hooks/generation-page.ts` (۴۵۳ خط) طبق نقشه‌ی بخش ۲ سند معماری
   - `dynamic-config/model/form-schema.ts` (۱۰۰۰ خط) به visibility، sanitize، defaults، resolver و field-meta
   - `auth/services/session-manager.ts` (۳۸۱ خط)
   - `dynamic-config/hooks/use-dynamic-config-form.ts` (۳۲۳ خط)
   - `editor/components/editor-studio-inspector.tsx` (۳۲۰ خط)
5. رفع تخلف‌های `shared` → `features`.
6. برداشتن `export` از نمادهایی که فقط داخل فایل خودشان استفاده می‌شوند (به جز API کامپوننت‌های shadcn).
7. کارهای کوچکی که بخش ۳ و ۷ سند معماری مشخص کرده‌اند:
   - جایگزینی رنگ‌های hex در CSS Moduleهای صحنه‌های هنری با token (۱۲ فایل). نیاز به بررسی بصری دارد.
   - انتقال منطق snap از `editor/hooks/use-image-alignment-snap.ts` به `editor/model/image-alignment.ts` با تست واحد.
   - export هوک به‌جای atom برای `appLayoutAtom` و `pendingUploadsGroupedAtom`.
   - حذف `public/sw.js` (kill-switch) بعد از چند هفته از ۷ نوامبر ۲۰۲۶.
   - رفع چرخه‌ی تست `file-manager/_tests/harness.tsx` → `media-uploader`.

## ابزار پیدا کردن کد مرده

پروژه ابزاری مثل knip ندارد. در این دوره یک اسکریپت موقت با TypeScript Language Service استفاده شد که دو چیز پیدا می‌کرد: فایل‌هایی که از `src/app/main.tsx` به آن‌ها نمی‌رسیم، و exportهایی که جز در barrelها جایی import نمی‌شوند. هر مورد قبل از حذف با جستجوی متنی هم چک شد، چون اسم فایل‌ها و importها گاهی پویا ساخته می‌شوند (مثلاً عکس‌های `public/images/boot/*` با `` `/images/boot/${scene}.webp` ``). اگر این کار تکرار می‌شود، اضافه کردن knip به‌عنوان devDependency پیشنهاد می‌شود.
