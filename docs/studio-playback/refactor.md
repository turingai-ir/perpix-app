# فازبندی ریفکتور پخش استودیو

> **فرض این سند:** پلن [`plan.md`](./plan.md) و نتیجه‌ی بنچمارک تأیید شود. مسیر پیش‌فرض: **WebCodecs (mediabunny) + Canvas2D + صدای BufferSource**؛ WebGL2/Pixi فقط اگر دروازه‌ی §۴ پلن اجازه دهد (فاز R8).
> فایل‌ها از خواندن کد فعلی در `apps/app/src/features/studio/` آمده‌اند؛ موارد علامت‌دار «[تأیید در R0]» هنوز خوانده/اندازه‌گیری نشده‌اند.

## وضعیت فعلی کد (آنچه واقعاً هست)
- **ساعت:** `hooks/use-playhead.ts` (کلاس `Playhead`، `requestAnimationFrame`، `MAX_STEP`)، با قلاب `clock` برای ساعت صوتی که از قبل وجود دارد.
- **ویدیو:** `services/video-session.ts` با `CanvasSink` (mediabunny) روی **main thread**، فریم را روی یک `HTMLCanvasElement` کپی می‌کند؛ سقف decode ‏1280؛ ‏`<video>` در ویرایشگر استفاده نمی‌شود.
- **صدا:** `services/audio-playback.ts` + `workers/audio.worker.ts` + `workers/audio-output.worklet.js` + `model/audio-ring-buffer.ts` (دیکود و میکس کلیپ‌ها در Audio Worker + پخش از Ring Buffer در `AudioWorklet` بدون تخصیص حافظه؛ `AudioBufferSourceNode` به‌عنوان fallback؛ هندل سوییچ بی‌صدای iOS؛ و `audio-buffers.ts` با `remuxAudio` و `audio-feed-host.ts` برای مسیر Safari < 26).
- **رندر:** بوم ویرایشگر با react-konva (`components/design-canvas.tsx`, `object-node.tsx`, `timeline-stages.tsx`…، ۱۲ فایل) ؛ ‏`renderer/document-painter.ts` و `model/paint-document.ts` برای رسم خالص.
- **export:** ‏`workers/export-*.ts` و `render-frame.ts` (رسم `paintDocument` روی `OffscreenCanvas` در Worker) با `FrameCursor` جدا در `export-frames.ts`.
- **منابع:** ‏`services/resource-ledger.ts`، `media-store.worker.ts` (OPFS).

یعنی اساس WebCodecs و Web Audio از قبل هست؛ ریفکتور بیشتر «جابه‌جایی کار از main thread، ساعت و lifecycle درست، و یکی‌کردن مسیر preview/export» است و بازنویسی از صفر نیست. قاعده‌ی کلی (تصمیم نهایی): **مسیر قدیمی کنار گذاشته شد؛ پرچم `engine` و مسیر دوگانه نداریم.** هر فاز مستقیم روی همین کد، با تست رفتاری و در PR کوچک.

## وضعیت اجرا

| فاز | وضعیت |
|---|---|
| R0 | محک ساخته شد (`apps/app/bench/`)؛ **نتیجه‌ی گوشی واقعی هنوز نیست**؛ پرچم `engine` حذف شد |
| R1 | انجام شد: `audioSignature` پایدار؛ صدا با ویرایش طرح قطع نمی‌شود؛ حذف `batchDraw` ۶۰fps ویدیو و محدود کردن `pixelRatio` به `1` هنگام پخش در `use-canvas-fit.ts`؛ تراتل ۳۰fps کپشن در پخش |
| R2 | انجام شد: `AudioClock` (مهلت شروع ۱٫۵ ثانیه؛ مقدار حدسی) + جداسازی دیکود/میکس صدا در `audio.worker.ts` و پخش از Ring Buffer در `audio-output.worklet.js` (`AudioWorklet` با fallback خودکار) |
| R3 | انجام شد به شکل ساده‌تر: `FrameCursor` مشترک بین preview و export؛ رابط `FrameSource` **عمداً ساخته نشد** (قاعده‌ی سه‌گانه) |
| R4 | **کوچک شد و ساخته نمی‌شود، مگر trace گوشی خلافش را نشان دهد.** شرط خود فاز («اگر Konva گلوگاه نیست») با پروفایل دسکتاپ برقرار شد: رسم Konva ~۱٪ بود. `document-painter.ts` از قبل روی `paintDocument` سوار است (فقط لایه‌بندی کش برای export)، پس ادغامی لازم نیست. صحنه‌ی preview همچنان Konva است و پرایتی آن با export را `render-parity.spec.ts` می‌سنجد. سطح پخش جدا فقط اگر trace Safari/Chrome Android رسم Konva را گلوگاه نشان داد |
| R5 | انجام شد در حد ممکن بدون داده‌ی دستگاه: `pickTier` (cores/deviceMemory ⇒ سقف اندازه‌ی decode ۸۵۴/۱۲۸۰/۱۶۰۰ و سقف decoder ۲/۳/۴) + `FrameGovernor` (۲۰٪ فریم دیرتر از ۵۰ms در پنجره‌ی ۶۰تایی ⇒ ۷۵٪ اندازه، حداقل ۴۸۰px) + کاهش `MAX_CATCH_UP` به `0.5s`. **همه‌ی آستانه‌ها حدسی‌اند.** probe با `isConfigSupported`/decode آزمایشی و micro-benchmark ساخته نشد (به عددهای محک وابسته است) |
| R6 | **فقط Chromium، بدون داده‌ی گوشی:** `VideoSession` همان کد را داخل `video-preview.worker.ts` اجرا می‌کند و `WorkerVideoSession` فریم (`ImageBitmap`) را روی canvas نمایش می‌کشد؛ انتخاب با `decodesInWorker()` (برند Chromium). Safari/Firefox روی main thread می‌مانند تا محک jitter Worker اجرا شود. **اندازه‌گیری نشده:** سودِ واقعی روی گوشی؛ رسم کپشن `paintDocument` در Worker انجام نشد (تنها decode منتقل شد) |
| R7 | انجام شد جز proxy: بازسازی decoder یک‌بار پس از خطا، توقف در `hidden`، آزادسازی decoder ویدیوهایی که در لحظه‌ی فعلی روی صفحه نیستند، سقف سخت‌گیرانهٔ `maxDecoders` در `use-video-playback.ts`، و یکپارچگی Workerها/`AudioContext`/`ImageBitmap`های filmstrip با `resource-ledger` و بستن `ImageBitmap` هنگام خروج. **انجام نشده:** proxy برای >1080p (به محک و تصمیم سمت دستگاه/سرور وابسته است). در مرورگر واقعاً background‌شده تست نشده |
| R8 | `pixi.js` ^8.23 نصب شد (تأیید صریح کاربر). **مسیر رندر Pixi در محصول ساخته نشده:** جایگزینی سطح پخش نیازمند parity با ترنسفرم/انیمیشن/crop اشیا است و بدون داده‌ی گوشی ریسک بالا و سود نامعلوم دارد. به‌جای آن تست `pipeline` در محک حالا سه مسیر Canvas2D / WebGL2 خام / Pixi را با هم می‌سنجد (روی دسکتاپ با GL نرم‌افزاری فقط اجرا شد و عددش بی‌معناست). اگر گوشی برتری Pixi را نشان داد، سطح پخش ساخته می‌شود؛ وگرنه وابستگی حذف می‌شود |
| R9 | انجام شد جز اعتبارسنجی با داده‌ی واقعی: مسیر legacy و پرچم `engine` وجود ندارد؛ filmstrip یکی‌یکی و در Chromium در Worker decode می‌شود؛ RUM با Sentry Metrics (`studio.playback.late_share` نمونه‌برداری ۱ از ۵، `.downscale`، `.retry`، `.failed`، `.tier` با cores/memory/side). هیچ نام یا شناسه‌ای از کاربر ارسال نمی‌شود. **تأییدنشده:** اینکه پروژه‌ی Sentry شما `metrics` را فعال دارد و در production نمایش می‌دهد؛ در dev هیچ‌چیز ارسال نمی‌شود |

پروفایل `batchDraw` (Chromium headless روی دسکتاپ، CPU کند‌شده ۴×، dev build، ویدیوی ۸ ثانیه‌ای، ۴ ثانیه play، CDP Profiler): **فرضیه رد شد.** کل رسم Konva (`drawScene`/`_drawChildren`/`batchDraw`) حدود ۱٫۱٪ زمان نمونه‌ها بود (`redrawTimed` و `place` هر کدام ~۰٫۱٪). ۷۲٪ زمان `(program)` است، یعنی کار native (decode، raster، compositor) که پروفایل JS نشان نمی‌دهد. در سمت JS بزرگ‌ترین مورد رندر مجدد React هنگام play است (~۱۵٪ شامل dev overhead؛ `TimelineHeader` با `TimeReadout`/`Slider`/دکمه‌ها ~۲٫۵٪). رسیدن به ۱۷fps در این شرایط یعنی گلوگاه در کار native است؛ برای تأیید روی گوشی به trace واقعی Safari/Chrome Android نیاز است. نتیجه: حذف `batchDraw` ارزش اولویت ندارد؛ اولویت بعدی رندر مجدد `TimelineHeader` در play و سپس trace native.

## فازها

### R0 — خط پایه و تور ایمنی (۲–۳ روز)
- اجرای محک `apps/app/bench/` روی ≥۳ گوشی؛ ثبت نتیجه در `docs/studio-playback/bench-results.md`.
- ثبت trace پخش فعلی (Safari Web Inspector و Chrome) برای تأیید گلوگاه‌ها: هزینه‌ی به‌روزرسانی نودهای Konva هنگام play، decode روی main thread، رسم کپشن. [تأیید در R0]
- شمارنده‌های dev-only: frame-time، فریم افتاده، زمان decode/رسم، حافظه‌ی تخمینی.
- تست‌های رفتاری پخش فعلی (seek، pause، cut، صدا) که قبل و بعد باید سبز بمانند.
- **خروج:** عددهای پایه‌ی هر دستگاه و تصمیم نهایی دروازه‌ها در `plan.md` §۴.

### R1 — اصلاح‌های ارزان روی مسیر فعلی (۱–۲ روز، موازی با R0)
امضای پایدار کلیپ‌های صوتی (`audio-feed-host.ts`/`audio-playback.ts`)، کلید کش پایدار کپشن، حذف `batchDraw` بی‌مورد، محدود کردن `pixelRatio` هنگام play. هر مورد با تست رفتاری. **خروج:** بهبود قابل اندازه‌گیری در شمارنده‌های R0، بدون تغییر API.

### R2 — ساعت و transport (۲–۳ روز)
استخراج `PlaybackClock` از `Playhead`: حالت‌های playing/paused/stalled/interrupted، منبع صدا به‌عنوان master، توقف ساعت هنگام stall. API عمومی `Playhead` (`seek/play/pause/clock`) ثابت می‌ماند. تست با ساعت جعلی. **خروج:** تست‌های ساعت و عدم رگرسیون seek.

### R3 — انتزاع FrameSource (۳–۴ روز)
رابط `FrameSource { prepare(t); frame(): CanvasImageSource | null; dispose() }`. `VideoSession` پشت آن می‌رود **بدون تغییر رفتار**؛ `FrameCursor` در `export-frames.ts` هم از همان پیاده‌سازی/نوع مشترک استفاده کند (حذف تکرار). **خروج:** preview و export از یک رابط می‌گذرند؛ تست‌های export سبز.

### R4 — صحنه‌ی مشترک و سطح پخش (۱ هفته)
- یک مسیر رسم برای (scene, t): ادغام `renderer/document-painter.ts` و `paintDocument` به‌عنوان تنها سازنده‌ی صحنه برای preview و export.
- **سطح پخش:** هنگام play به‌جای به‌روزرسانی نودهای Konva، یک canvas ساده با همان رسم خالص نمایش داده می‌شود؛ هنگام pause/edit دوباره Konva. (فرضیه‌ی اصلی؛ اگر trace R0 نشان داد Konva گلوگاه نیست، این فاز کوچک می‌شود.) [تأیید در R0]
- handleهای انتخاب/transformer روی DOM/Konva همان‌طور می‌مانند؛ `@perpix/caption-renderer` تغییر نمی‌کند.
**خروج:** parity پیکسلی preview و export روی صحنه‌های S1–S3؛ بدون جهش بصری هنگام سوییچ play/pause.

### R5 — تشخیص قابلیت و governor (۴–۵ روز)
ماژول `engine-capability`: `getContext` واقعی در Worker، `isConfigSupported` + decode آزمایشی از فایل کاربر، micro-benchmark کوتاه → Tier T0/T1/T2. governor: تنزل خودکار (سقف decode، نرخ کپشن، proxy) با frame-time. نتیجه‌ی تشخیص در telemetry ثبت شود. **خروج:** تست واحد برای ماتریس قابلیت جعلی؛ تنزل/ارتقا در soak ۱۰ دقیقه‌ای بدون نوسان.

### R6 — decode و رسم خارج از main thread (۱–۲ هفته؛ وابسته به محک)
`playback.worker`: decode (mediabunny) و رسم `paintDocument` روی `OffscreenCanvas`، انتقال با `ImageBitmap`/transferable. **Safari: تا وقتی محک jitter Worker را رد نکرده، decode روی main thread می‌ماند** (Tier تصمیم می‌گیرد). هر `VideoFrame` را مالک واحد `close()` می‌کند. **خروج:** main thread در play روی گوشی هدف < ۵۰٪ frame budget؛ مسیر main-thread قابل انتخاب با پرچم.

### R7 — lifecycle موبایل، حافظه و proxy (۱ هفته)
روی `hidden`: توقف، ذخیره‌ی playhead، آزادسازی decoder/frame؛ روی `visible`: `AudioContext.resume()` با timeout، ساخت دوباره‌ی decoder و seek به keyframe قبلی، بازسازی بعد از context loss/reload. مدیریت `QuotaExceededError` (در `resource-ledger`). سقف decoder هم‌زمان. proxy برای ویدیوی >1080p یا نرخ بالا (سمت دستگاه یا سرور طبق محک). **خروج:** بدون kill در ۱۵ دقیقه و ۳ بار background/foreground.

### R8 — (اختیاری) رندر WebGL2/Pixi
فقط اگر دروازه‌ی `texImage2D(VideoFrame)` و پروفایل کپشن (S3) برد را نشان دهد. نصب `pixi.js` نیازمند **تأیید صریح** (AGENTS.md). پشت Tier T2/پرچم؛ Canvas2D همیشه fallback.

### R9 — filmstrip، RUM، پاک‌سازی
filmstrip در Worker؛ RUM برای تنظیم آستانه‌ها؛ حذف مسیر legacy (مسیر legacy از قبل حذف شده است).

## ترتیب و وابستگی
R0 → (R1 ∥ R2) → R3 → R4 → R5 → R6 → R7 → R8? → R9. فازهای R1 تا R5 به نتیجه‌ی محک بسته نیستند و می‌توانند قبل از R6 مرج شوند.

## قواعد اجرا (AGENTS.md)
هر فاز یک PR کوچک؛ تغییر رفتاری با تست (قرمز → سبز)؛ فاز ‌های لمس‌کننده‌ی canvas/صدا/آفلاین طبق «Critical changes»: خواندن `FRONTEND_ARCHITECTURE_FULL.md` و اجرای lint/typecheck/تست مرتبط. بدون وابستگی جدید مگر R8 با تأیید. فایل‌های جدید زیر ~۱۰۰ خط منطقی.
