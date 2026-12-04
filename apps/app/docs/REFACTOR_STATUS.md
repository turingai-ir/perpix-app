# وضعیت بازسازی فرانت PerPix

> به‌روزرسانی: ۴ دسامبر ۲۰۲۶ · قواعد پایدار معماری در `docs/agent-guides/FRONTEND_ARCHITECTURE_FULL.md` هستند. این فایل فقط وضعیت کار جاری است و با پیشرفت کار به‌روز یا حذف می‌شود.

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

## کار refactor جداسازی منطق

برنچ `refactor/separate-logic-from-ui` پیدا شد و در این شاخه ادغام شده است. کارش در یک کامیت (`bff7cac2`، ۷۷ فایل) است، نه چهار کامیت جدایی که قبلاً گزارش شده بود: providerهای رویداد، شکستن `generation/hooks/model.ts` و `generation-page.ts`، و انتقال منطق کامپوننت‌ها به هوک.

## مشکلات باز

1. **۲۸ تست e2e روی همین شاخه شکست می‌خورند** (اجرای کامل ۴ دسامبر ۲۰۲۶: ۸۹۵ تست، ۸۲۶ پاس با ۴ worker؛ هر شکست جدا با یک worker دوباره اجرا شد و ۱۰ تا پاس شدند). هر ۲۸ تا روی `b8955e6c` بدون تغییرات این دور هم شکست می‌خورند، پس از کار این دور نیستند:

   | فایل تست | تعداد |
   | --- | --- |
   | `auth/_tests/auth-sign-out-pending.spec.ts` | ۵ |
   | `auth/_tests/auth-sign-out.spec.ts` | ۴ |
   | `dashboard/_tests/home-dashboard.spec.ts` | ۴ |
   | `generation-history-recovery.spec.ts` | ۴ |
   | `generation-history.spec.ts` | ۳ |
   | `router/_tests/dynamic-import-recovery.spec.ts` | ۲ |
   | بقیه (هر کدام ۱): `dynamic-config-schema`، `generation-video-prompt-box`، `production-bundle`، `sidebar-install-accessibility`، `wallet-checkout`، `file-manager` | ۶ |

   ۲۷ تست هم اجرا نشدند (بلوک‌های سریالی بعد از اولین شکست متوقف می‌شوند).
2. **چرخه در تست‌ها رفع شد:** `Picker` به `media-uploader/_tests/picker-harness.tsx` رفت.
3. **`shared` → `features`:** فقط `shared/api/client.ts` مانده که استثنای مستند سند معماری است.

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
  - **نتیجه‌ی بنچمارک (p95، ۴K):** با ۲۰۰ شیء از حدود ۳۳–۴۱ms به حدود ۱۰–۱۴ms رسید. با ۵۰ شیء فرق در حد نویز است (۱۰–۱۲ms). در 1080×1920 با ۲۰۰ شیء از حدود ۸ms به حدود ۳ms رسید. این عددها روی دسکتاپ گرفته شده‌اند.
  - **کجا استفاده می‌شود:** `workers/export-video.ts` از همین painter استفاده می‌کند و `render-frame` بدون تغییر ماند.
  - **هم‌شکلی آیکن:** کشیدن آیکن در ادیتور و در export با `_tests/render-parity.spec.ts` تست شد و یکی است.
- **دامنه عوض شد (۴ دسامبر ۲۰۲۶):** به خواست کاربر قابلیت تازه ساخته نمی‌شود. باقی کار فقط جایگزینی کد دست‌نویس با پکیج است (فاز ۴ تازه در `STUDIO_V2_IMPLEMENTATION.md`):
  - **فاز ۴، اول API بومی:** مبنا دستگاه‌های ۲۰۲۲ به بعد است. gsap از `pose.ts` و `use-playhead.ts` برداشته شد و ریاضی ease و `requestAnimationFrame` بومی برگشتند. زوم و pinch تایم‌لاین با Pointer Events بومی می‌ماند. fallback رندر روی main thread (که مصرف‌کننده‌ای نداشت) و چک وجود OPFS حذف شدند. دو تست تازه برای Ctrl+wheel و pinch ماندند. جزئیات: «نتیجه‌ی فاز ۴» در `STUDIO_V2_IMPLEMENTATION.md`.
  - **`rbush` رد شد:** `_tests/snap-benchmark.spec.ts` با ۵۰۰ هدف p95 بین ۰.۵۶ و ۰.۷۴ms داد.
  - **حذف از پلن:** export پس‌زمینه‌ای و قابل‌ادامه، WebGPU و Clock، دستیار AI، حذف پس‌زمینه، کپشن، افکت‌ها و شیء تصویر.
  - **spike حذف شد:** صفحه‌ی `/studio-v2/_spike`، `export/`، `workers/spike.worker.ts`، تست‌هایش، کلیدهای `spike-*` و `STUDIO_V2_SPIKE_RESULTS.md`.
- **شکستن فایل‌های بزرگ Studio v2 (۴ دسامبر ۲۰۲۶):** بدون تغییر رفتار، هر فایل بر اساس مسئولیتش:
  - `design-canvas.tsx` از ۴۲۹ به ۱۷۳ خط رسید. جدا شدند: `useElementSize`، `useCanvasFit`، `OverflowGhostLayer`، `useCanvasPlayback` (نمایش و حرکت objectها با playhead)، `useSelectionHandles`، `useCanvasSnapping` و `SelectionTransformer`.
  - `design-editor.tsx` از ۲۵۹ به ۲۱۰ خط رسید. جدا شدند: `EditorActions` (سرصفحه) و `SelectedObjectProperties`.
  - `icon-canvas-grid.tsx` از ۲۶۲ به ۹۹ خط رسید. نقاشی و تشخیص کاشی زیر pointer به تابع‌های خالص `icon-grid-paint.ts` رفتند و وضعیت نما به `useIconGridView`.
  - `timeline-tracks.tsx` از ۲۱۴ به ۱۷۹ خط رسید. `followPointer` به فایل خودش رفت، `useDurationPull` و `useTimelineLatest` ساخته شدند.
  - `timeline-panel.tsx` و `timing-nudge.tsx`: `TimeReadout` و `NudgeButton` به فایل خودشان رفتند. دو هشدار lint «خواندن ref هنگام render» هم برطرف شد.
  - دست نخوردند: فایل‌های model (`snapping`، `sweep-plan`، `janitor`، `design-command`)، `clip-row` و `timeline-stages`. هر کدام یک مسئولیت دارند و طبق AGENTS.md فقط برای رسیدن به سقف خط شکسته نمی‌شوند.
- **پاک‌سازی پکیج‌های app (۴ دسامبر ۲۰۲۶):**
  - **حذف شد:** `next-themes` (Provider آن mount نبود؛ sonner حالا `theme="system"` است)، `react-icons` (تنها آیکن تلگرام با `TelegramLogoIcon` از phosphor)، `react-use` (دو `useDebounce` با `setTimeout` در `useEffect`).
  - **انیمیشن‌های auth** (`otp-field`، `auth-reaction`، `auth-celebration`) از gsap به `useAnimate` در `motion` رفتند. قاعده: انیمیشن‌های UI با `motion`، و gsap برای canvas می‌ماند. easeها در `shared/lib/motion.ts`.
  - **می‌ماند:** `dayjs` (تصمیم کاربر)، `@microsoft/fetch-event-source` (هدر `Authorization`)، `idb-keyval`، `comlink`، `mediabunny`، `react-number-format`.
- **منتظر backend:** thumbnail کارت‌ها (فیلد `document` در `designSummarySchema`)، autosave با `PATCH`.
- **عمداً انجام نشده:** `rbush` (اندازه‌گیری گفت لازم نیست)، `harfbuzzjs`، ویرایش درجای متن، `culori`، صدا در export.
- تغییر `design-page.tsx` (آیکون خانه به‌جای فلش برگشت) در working tree است و از این کار نیست؛ کلاس `ltr:rotate-180` روی آن دیگر معنایی ندارد.

## کارهای باقی‌مانده به ترتیب اولویت

انجام‌شده در ۴ دسامبر ۲۰۲۶:
- جداسازی منطق از کامپوننت‌ها: بیشترش در `bff7cac2` بود. منطق پخش `audio-`/`video-preview-button` در `useMediaPreview` یکی شد. بقیه‌ی کامپوننت‌های فهرست قبلی فقط state بصری دارند.
- `auth/services/session-manager.ts` (۳۸۵ → ۳۱۳ خط): کارهای حساب (`signOutEverywhere`، `changePassword`، `completePasswordReset`) در `account-actions.ts` و نیت خروج در `sign-out-intent.ts`. fallback نبودن Web Locks حذف شد.
- `use-dynamic-config-form.ts` (۳۲۳ → ۲۷۹ خط): دو effect همگام‌سازی در `use-dynamic-config-sync.ts`.
- `appLayoutAtom` و `pendingUploadsGroupedAtom` دیگر export نمی‌شوند؛ جایشان `useCloseSidebar` و `clearPendingUploads` است.
- `export` از ۹۵ نماد که فقط در فایل خودشان استفاده می‌شدند برداشته شد؛ `writeStream` و `DesignAssistant` که هیچ استفاده‌ای نداشتند حذف شدند.
- Playwright: پیام‌های Paraglide قبل از بارگذاری specها به فایل معمولی compile می‌شوند (dev server آن‌ها را `virtual:` می‌سازد) و specهای Vitest در `__tests__` از جمع‌آوری کنار گذاشته شدند.

باقی‌مانده:
1. رفع ۲۸ تست شکست‌خورده‌ی بالا.
2. شکستن `dynamic-config/model/form-schema` و `editor-studio-inspector` لازم نیست (حالا ۱۲ و ۵۰ خط‌اند).
3. ~~جایگزینی رنگ‌های hex در CSS Moduleهای صحنه‌های هنری با token~~: بسته شد (۴ دسامبر ۲۰۲۶). رنگ‌های تصویرسازی جزو اثر هنری‌اند و می‌مانند؛ قاعده در `FRONTEND_ARCHITECTURE_FULL.md` §۳.
4. ~~حذف `public/sw.js` (kill-switch)~~: حذف شد (۴ دسامبر ۲۰۲۶).

## ابزار پیدا کردن کد مرده

پروژه ابزاری مثل knip ندارد. در این دوره یک اسکریپت موقت با TypeScript Language Service استفاده شد که دو چیز پیدا می‌کرد: فایل‌هایی که از `src/app/main.tsx` به آن‌ها نمی‌رسیم، و exportهایی که جز در barrelها جایی import نمی‌شوند. هر مورد قبل از حذف با جستجوی متنی هم چک شد، چون اسم فایل‌ها و importها گاهی پویا ساخته می‌شوند (مثلاً عکس‌های `public/images/boot/*` با `` `/images/boot/${scene}.webp` ``). اگر این کار تکرار می‌شود، اضافه کردن knip به‌عنوان devDependency پیشنهاد می‌شود.
