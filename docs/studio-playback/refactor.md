# فازبندی ریفکتور پخش استودیو

> **فرض این سند:** پلن [`plan.md`](./plan.md) و نتیجه‌ی بنچمارک تأیید شود. مسیر پیش‌فرض: **WebCodecs (mediabunny) + Canvas2D + صدای BufferSource**؛ WebGL2/Pixi فقط اگر دروازه‌ی §۴ پلن اجازه دهد (فاز R8).
> فایل‌ها از خواندن کد فعلی در `apps/app/src/features/studio/` آمده‌اند؛ موارد علامت‌دار «[تأیید در R0]» هنوز خوانده/اندازه‌گیری نشده‌اند.

## وضعیت فعلی کد (آنچه واقعاً هست)
- **ساعت:** `hooks/use-playhead.ts` (کلاس `Playhead`، `requestAnimationFrame`، `MAX_STEP`)، با قلاب `clock` برای ساعت صوتی که از قبل وجود دارد.
- **ویدیو:** `services/video-session.ts` با `CanvasSink` (mediabunny) روی **main thread**، فریم را روی یک `HTMLCanvasElement` کپی می‌کند؛ سقف decode ‏1280؛ ‏`<video>` در ویرایشگر استفاده نمی‌شود.
- **صدا:** `services/audio-playback.ts` + `audio-buffers.ts` + `audio-feed-host.ts` (BufferSource زمان‌بندی‌شده، `AHEAD = 1.5s`، هندل سوییچ بی‌صدای iOS)؛ ‏`workers/audio-feed.ts`.
- **رندر:** بوم ویرایشگر با react-konva (`components/design-canvas.tsx`, `object-node.tsx`, `timeline-stages.tsx`…، ۱۲ فایل) ؛ ‏`renderer/document-painter.ts` و `model/paint-document.ts` برای رسم خالص.
- **export:** ‏`workers/export-*.ts` و `render-frame.ts` (رسم `paintDocument` روی `OffscreenCanvas` در Worker) با `FrameCursor` جدا در `export-frames.ts`.
- **منابع:** ‏`services/resource-ledger.ts`، `media-store.worker.ts` (OPFS).

یعنی اساس WebCodecs و Web Audio از قبل هست؛ ریفکتور بیشتر «جابه‌جایی کار از main thread، ساعت و lifecycle درست، و یکی‌کردن مسیر preview/export» است و بازنویسی از صفر نیست. قاعده‌ی کلی: هر فاز پشت feature flag و با مسیر قدیمی قابل برگشت.

## فازها

### R0 — خط پایه و تور ایمنی (۲–۳ روز)
- اجرای محک `apps/app/bench/` روی ≥۳ گوشی؛ ثبت نتیجه در `docs/studio-playback/bench-results.md`.
- ثبت trace پخش فعلی (Safari Web Inspector و Chrome) برای تأیید گلوگاه‌ها: هزینه‌ی به‌روزرسانی نودهای Konva هنگام play، decode روی main thread، رسم کپشن. [تأیید در R0]
- شمارنده‌های dev-only: frame-time، فریم افتاده، زمان decode/رسم، حافظه‌ی تخمینی.
- پرچم `engine` (legacy | new) و تست‌های رفتاری پخش فعلی (seek، pause، cut، صدا) که قبل و بعد باید سبز بمانند.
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
filmstrip در Worker؛ RUM برای تنظیم آستانه‌ها؛ حذف مسیر legacy و پرچم `engine` پس از یک چرخه‌ی پایدار.

## ترتیب و وابستگی
R0 → (R1 ∥ R2) → R3 → R4 → R5 → R6 → R7 → R8? → R9. فازهای R1 تا R5 به نتیجه‌ی محک بسته نیستند و می‌توانند قبل از R6 مرج شوند.

## قواعد اجرا (AGENTS.md)
هر فاز یک PR کوچک؛ تغییر رفتاری با تست (قرمز → سبز)؛ فاز ‌های لمس‌کننده‌ی canvas/صدا/آفلاین طبق «Critical changes»: خواندن `FRONTEND_ARCHITECTURE_FULL.md` و اجرای lint/typecheck/تست مرتبط. بدون وابستگی جدید مگر R8 با تأیید. فایل‌های جدید زیر ~۱۰۰ خط منطقی.
