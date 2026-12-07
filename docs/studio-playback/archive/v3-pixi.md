# موتور پخش استودیو — v3.1 (PixiJS روی Worker)

> **بایگانی:** این سند پیش‌نویس تاریخی است و پلن معتبر در [`../plan.md`](../plan.md) است. اگر با آن تناقض دارد، `plan.md` ملاک است.

> نسخهٔ بهینه‌شدهٔ [studio-playback-engine-v3.md](./v3-original.md). تغییر اصلی: به‌جای نوشتن کامپوزیتور WebGL2 و texture cache دستی، از **PixiJS v8** استفاده می‌کنیم. بقیهٔ معماری (Worker، AudioWorklet، Konva فقط برای تعامل) همان است.

---

## ۱. چه چیزی عوض می‌شود

| در v3 | در v3.1 |
| :--- | :--- |
| `renderer/webgl-compositor.ts` (شیدر، ماتریس، opacity) | حذف؛ `Sprite` / `Container` در Pixi |
| `renderer/texture-cache.ts` (چرخهٔ عمر `WebGLTexture`) | حذف؛ `Texture` / `TextureSource` در Pixi، با `destroy()` صریح |
| `renderer/layer-composer.ts` (ترتیب لایه، pose، dirty check) | نازک می‌شود: ساخت و به‌روزرسانی scene graph، با `renderer.render` فقط وقتی dirty است |
| `playback.worker.ts` | می‌ماند؛ Pixi با `DOMAdapter.set(WebWorkerAdapter)` روی `OffscreenCanvas` اجرا می‌شود |
| صدا، filmstrip، Konva تعاملی | **بدون تغییر** |

حدود سه فایل پیچیدهٔ GPU که باید خودمان می‌نوشتیم و تست می‌کردیم حذف می‌شود. ریسک context lost، premultiplied alpha و تغییر سایز روی iOS را Pixi مدیریت می‌کند (باز هم باید روی دستگاه واقعی تست شود).

## ۲. چه چیزی حل نمی‌شود (مهم)

Pixi فقط لایهٔ رندر را عوض می‌کند. این‌ها همچنان کار ما هستند:
- دیکود ویدیو در Worker، frame dropping و `close()` فوری فریم‌ها.
- کش و هزینهٔ زیرنویس (`@perpix/caption-renderer` همچنان Canvas2D است؛ خروجی‌اش یک `Texture` در Pixi می‌شود).
- مشکلات صدا (AudioWorklet و Audio Worker).
- هماهنگی ساعت و scrubbing.

## ۳. اصل طراحی: یک scene builder برای preview و export

ریسک بزرگ v3 دو رندرر بود (WebGL برای preview و Canvas2D برای export). با Pixi می‌توانیم این را حذف کنیم:

```text
DesignDocument + time
        │
        ▼
 buildScene(document, time)      ← یک تابع خالص، بدون DOM
        │
   ┌────┴─────┐
   ▼          ▼
 Preview     Export
 (Worker,    (export.worker,
  canvas      renderer.extract / OffscreenCanvas
  نمایشی)     → VideoEncoder)
```

- `buildScene` جایگزین نقش `paintDocument` می‌شود و تنها منبع حقیقت ظاهر است.
- **مهاجرت export اختیاری و آخرین فاز است.** تا آن موقع `paintDocument` فعلی برای export می‌ماند و تست parity (`render-parity.spec.ts`) اختلاف را می‌گیرد.
- اگر parity روی متن یا زیرنویس فارسی قابل قبول نشد، export روی Canvas2D می‌ماند و فقط preview با Pixi اجرا می‌شود.

## ۴. نگاشت اشیا به Pixi

| شیء | نمایش در Pixi |
| :--- | :--- |
| `video` | `Sprite` با تکسچری که هر فریم از `VideoFrame` به‌روز می‌شود؛ فریم بعد از آپلود `close()` می‌شود |
| `text`، `icon` | painterهای موجود روی `OffscreenCanvas` کوچک رسم می‌شوند، یک‌بار به `Texture` تبدیل و تا تغییر شیء کش می‌شوند |
| `caption` | `offscreenCaptions` در Worker؛ خروجی فقط وقتی `renderKey` عوض شد به تکسچر زیرنویس آپلود می‌شود (کلید بر پایهٔ صفحه، کلمه و فاز انیمیشن، نه `timeMs` اعشاری) |
| pose / انیمیشن | `position`، `rotation`، `scale`، `alpha` روی `Container` هر شیء |
| پس‌زمینه | همچنان CSS پشت بوم (`<figure>`) |

## ۵. ساختار نهایی

```text
MAIN: React + Timeline + AudioContext
  ├─ <canvas> (OffscreenCanvas منتقل‌شده → Pixi در Worker)
  └─ Konva شفاف: فقط Pause/Edit (انتخاب، درگ، SnapGuides)

PLAYBACK WORKER: Pixi Application (WebGL) + VideoSampleSink + offscreenCaptions
AUDIO WORKER → AudioWorklet (ring buffer)
FILMSTRIP WORKER
```

تعامل در حین drag: شیء انتخاب‌شده در Pixi مخفی (`visible = false`) و در Konva کشیده می‌شود؛ بعد از `onDragEnd` سند جدید به Worker می‌رود. این نقطه با یک spike تأیید می‌شود (فاز ۰).

## ۶. فازها (با ترتیب اصلاح‌شده)

### فاز ۰: اندازه‌گیری و spike (۲ تا ۳ روز)
- profile وضعیت فعلی روی CPU 4× throttle و یک گوشی واقعی (iOS و Android)، برای داشتن عدد پایه.
- spike کوچک و جدا از کد اصلی: Pixi داخل Worker روی `OffscreenCanvas` با یک ویدیو و یک متن فارسی. باید تأیید شود:
  - روش رسمی: `import { Application, DOMAdapter, WebWorkerAdapter } from 'pixi.js'` و `DOMAdapter.set(WebWorkerAdapter)` قبل از ساختن هر چیز؛ main با `transferControlToOffscreen()` و worker با `app.init({ canvas })`. (زیرمسیر `pixi.js/webworker` در نسخه 8.17.1 وجود دارد ولی type ندارد؛ راهنمای رسمی را دنبال کن.)
  - آپلود `VideoFrame` به تکسچر Pixi (بدون کپی اضافه) پشتیبانی می‌شود.
  - `FontFace` و متن فارسی (shaping و RTL) در Worker روی Safari درست رسم می‌شود.
  - `requestAnimationFrame` در Worker روی Safari 17+ (در غیر این صورت ticker دستی با پیام ساعت از main).
  - اندازهٔ bundle با tree-shaking قابل قبول است.
- نصب `pixi.js` فقط در این فاز و با تأیید صریح (طبق AGENTS.md).
- **معیار ادامه:** همهٔ موارد بالا روی iOS واقعی سبز. اگر نه، برمی‌گردیم به Canvas2D در Worker.

### فاز ۱: اصلاح‌های ارزان (موازی با فاز ۰)
امضای پایدار کلیپ‌های صوتی، کلید کش پایدار زیرنویس، حذف `batchDraw` بی‌مورد، محدود کردن `pixelRatio` هنگام play. این‌ها مستقل از Pixi هستند و نتیجه‌شان زود دیده می‌شود.

### فاز ۲: صدا (AudioWorklet + Audio Worker)
مطابق v3 §۴.۱، با دو اصلاح: ساعت اصلی از تعداد فریم‌های پخش‌شده در Worklet گزارش شود (نه فقط `currentTime`)، و backpressure برای ring buffer تعریف شود. در مسیر Safari < 26 فقط remux در Worker است و `decodeAudioData` در main می‌ماند.

### فاز ۳: رندر پخش با Pixi در Worker
- فایل‌ها: `renderer/build-scene.ts`، `workers/playback.worker.ts`، `services/playback-engine.ts`، تغییر `design-canvas.tsx`.
- feature flag (`studioEngine: "legacy" | "pixi"`) تا مسیر قدیمی برای rollback بماند.
- dirty check: اگر نه ویدیو فریم تازه دارد، نه انیمیشنی حرکت کرده و نه زیرنویس عوض شده، `renderer.render` صدا زده نمی‌شود.
- رزولوشن تطبیقی موبایل: `PREVIEW_MAX_SIDE = 960` و `PREVIEW_MAX_DPR = 1.5`.
- **معیار پذیرش:** parity با `paintDocument` در `render-parity.spec.ts` (ویدیوی چرخیده، متن، آیکون، شفافیت، انیمیشن، زیرنویس فارسی)، بدون افت فریم در پخش ویدیو + زیرنویس روی 4× throttle، و `studio-leaks.spec.ts` با صفر منبع باز.

### فاز ۴: filmstrip در Worker
مطابق v3 §۴.۴؛ `ImageBitmap`ها در `ledger` ثبت و هنگام بستن طرح `close()` می‌شوند.

### فاز ۵ (اختیاری): export با همان scene builder
فقط اگر فاز ۳ در parity موفق بود. در غیر این صورت export روی `paintDocument` می‌ماند.

## ۷. ریسک‌ها

| ریسک | کاهش |
| :--- | :--- |
| Pixi و WebGL در Worker روی Safari 17 و 18 ناپایدار است (WebGL در Worker وابسته به OS 17+) | spike فاز ۰ روی دستگاه واقعی؛ feature flag و مسیر legacy |
| اندازهٔ bundle | import فقط ماژول‌های لازم؛ بارگذاری lazy همراه با استودیو |
| تفاوت ظاهری متن فارسی بین Pixi و Canvas2D | متن همچنان با painterهای موجود رسم می‌شود و فقط به‌صورت تکسچر نمایش داده می‌شود |
| لایهٔ تعامل Konva هنگام drag | طراحی دقیق در spike؛ در صورت مشکل، پیش‌نمایش drag در همان Konva |
| پیچیدگی وابستگی جدید | طبق AGENTS.md فقط با تأیید صریح نصب می‌شود |

## ۸. سطح حداکثر سازگاری (موبایل اول)

> **دامنهٔ پشتیبانی:** دستگاه‌های ۲۰۲۳ به بعد؛ کف iOS 17 و Android 13+. هر اشاره به iOS 16.4 در بخش‌های قبلی این سند (و در v3) منسوخ است. جزئیات و شواهد: `research/reports/معماری بهینه پخش ویدیو موبایل.md`.

اصل: **هر دستگاه بهترین مسیری را که توانایی‌اش را دارد می‌گیرد و هیچ دستگاهی پخش خراب نمی‌بیند.** پخش هرگز نباید از صدا عقب بیفتد؛ ویدیو فدا می‌شود، نه صدا.

### ۸.۱ سه سطح موتور با تشخیص قابلیت (capability detection)
تشخیص با آزمون واقعی انجام می‌شود، نه با User-Agent: ساخت `OffscreenCanvas` با WebGL2، وجود `VideoDecoder` و `isConfigSupported` برای codec همان فایل، وجود `AudioWorklet`، و تست کوچک آپلود تکسچر در Worker. نتیجه یک بار در `model/engine-capability.ts` (تابع خالص و تست‌پذیر) محاسبه و کش می‌شود.

| سطح | شرط | رندر | دیکود | صدا |
| :--- | :--- | :--- | :--- | :--- |
| **A** | Worker + WebGL2 روی `OffscreenCanvas` + WebCodecs | Pixi در Worker | Worker | AudioWorklet + Audio Worker |
| **B** | WebGL2 هست ولی `OffscreenCanvas` WebGL یا Worker ناپایدار است | Pixi روی main (`<canvas>` عادی) | Worker (ارسال `ImageBitmap`) | AudioWorklet |
| **C** | WebGL یا WebCodecs در دسترس نیست | مسیر legacy فعلی (Canvas2D / Konva) | فعلی | فعلی، با اصلاح امضای پایدار |

- کاربر هر سطحی را که بگیرد، سند، تایم‌لاین و export یکسان کار می‌کنند.
- اگر وسط کار `webglcontextlost` یا خطای Worker رخ داد و بازیابی ممکن نبود، موتور به سطح پایین‌تر **بدون ازدست‌دادن playhead** می‌رود و صدا ادامه می‌یابد.
- سطح در telemetry ثبت می‌شود تا ببینیم هر دستگاه عملاً کجا می‌افتد.

### ۸.۲ حاکم فریم (frame-time governor)
یک کنترل‌کنندهٔ تطبیقی در Worker، روی میانگین متحرک زمان فریم و نرخ drop، به‌ترتیب این اهرم‌ها را می‌کشد و وقتی دستگاه رها شد به عقب برمی‌گرداند (با histerezis تا نوسان نکند):
1. نرخ رندر زیرنویس ۶۰ ← ۳۰.
2. `PREVIEW_MAX_DPR` ۱.۵ ← ۱.
3. `PREVIEW_MAX_SIDE` ۹۶۰ ← ۷۲۰ ← ۵۴۰.
4. نرخ آپلود ویدیو به نصف (نمایش هر فریم دوم).
5. غیرفعال‌کردن افکت‌های پرهزینه (shadowBlur و Blur زیرنویس) در preview؛ export همیشه کامل است.

سیگنال‌های ورودی: زمان واقعی فریم، فشار حافظه (`performance.measureUserAgentSpecificMemory` یا شمارندهٔ داخلی `ledger`)، و `visibilitychange`. در Chrome Android از Compute Pressure API هم در صورت وجود برای تشخیص گرمای دستگاه استفاده می‌شود.

### ۸.۳ دیکود: محدودیت‌های واقعی موبایل
- **تعداد دیکودر همزمان محدود است** (سخت‌افزار iOS و برخی Androidها). سقف `MAX_ACTIVE_DECODERS` بر اساس سطح دستگاه؛ ویدیوهایی که در بازهٔ زمانی فعلی نیستند دیکودرشان بسته و پیش از رسیدن playhead (۱ تا ۲ ثانیه زودتر) دوباره باز می‌شود.
- **پروکسی از اختیاری به پیش‌فرض تغییر می‌کند** برای ویدیوهایی که بالاتر از 1080p، بالاتر از 30fps، HEVC یا 10-bit هستند: نسخهٔ 540p/720p با keyframe هر ۱ ثانیه در OPFS (`designs/<id>/proxy/<mediaId>`) ساخته می‌شود. تا آماده شدن پروکسی، پخش با کیفیت پایین و frame dropping کار می‌کند و نوار پیشرفت نمایش داده می‌شود. export فقط از فایل اصلی می‌خواند.
- `VideoDecoder.isConfigSupported` پیش از هر کاری؛ اگر codec پشتیبانی نشد، پروکسی H.264 ساخته می‌شود یا پیام «ناسازگار» (وضعیت `unsupported` فعلی) نمایش داده می‌شود.
- **سیاست سقوط عقب‌ماندگی:** صدا ساعت اصلی است؛ ویدیو اگر بیش از `MAX_CATCH_UP` عقب ماند، به نزدیک‌ترین keyframe می‌پرد. هیچ‌وقت صدا برای ویدیو منتظر نمی‌ماند.

### ۸.۴ چرخهٔ عمر موبایل
- **پس‌زمینه رفتن:** روی `visibilitychange` رندر و دیکود متوقف، تکسچرها آزاد و دیکودرها بسته می‌شوند؛ هنگام بازگشت بازسازی می‌شوند. iOS و Android هر دو در پس‌زمینه context را می‌کشند.
- **صدا:** `AudioContext` فقط با کنش کاربر `resume` می‌شود. مدیریت `interrupted` (تماس، Siri) و سوئیچ بی‌صدا در iOS (`navigator.audioSession.type = "playback"` در جاهایی که پشتیبانی می‌شود)، تغییر خروجی (هدفون و بلوتوث) و جبران تأخیر بلوتوث با `outputLatency`.
- **نرخ نمونه:** اگر `AudioContext.sampleRate` با فایل فرق داشت (۴۴.۱ و ۴۸ کیلوهرتز)، resample در Audio Worker انجام می‌شود، نه در main.
- **`SharedArrayBuffer`** فقط وقتی `crossOriginIsolated` باشد؛ مسیر پیش‌فرض `MessagePort` با Transferable است (بدون نیاز به COOP/COEP).
- **توان و باتری:** وقتی پخش و انیمیشن نیست، هیچ رندر و تیکی اجرا نمی‌شود؛ در حالت صرفه‌جویی باتری یا دمای بالا، governor یک پله سخت‌تر می‌شود.

### ۸.۵ حافظه
- بودجهٔ حافظه بر اساس سطح دستگاه (تخمین با `navigator.deviceMemory` در جایی که هست، و در Safari با رفتار مشاهده‌شده و فشار `ledger`) تعیین می‌شود.
- سقف اندازهٔ تکسچر از `gl.MAX_TEXTURE_SIZE` خوانده می‌شود (بعضی موبایل‌ها ۴۰۹۶)؛ تصاویر بزرگ‌تر قبل از آپلود کوچک می‌شوند.
- هر `Texture`، `VideoFrame`، `ImageBitmap`، `OffscreenCanvas` و Worker در `ledger` ثبت می‌شود و `studio-leaks.spec.ts` صفر نشتی را اجباری نگه می‌دارد.
- تکسچرهای شیء‌های خارج از بازهٔ زمانی، پس از یک مهلت (مثلاً ۲ ثانیه) آزاد می‌شوند.

### ۸.۶ RTL و فونت فارسی
- فونت‌ها قبل از اولین رندر در Worker با `FontFace` بارگذاری و تأیید می‌شوند (`document.fonts.check` یا معادل در Worker)؛ تا آماده نشدن، رندر متن به تأخیر می‌افتد تا فونت جایگزین دیده نشود.
- متن و زیرنویس فارسی همچنان با painterها و `caption-renderer` رسم می‌شوند و فقط به‌صورت تکسچر نمایش داده می‌شوند، پس shaping و RTL مثل export است.

### ۸.۷ ماتریس تست و اندازه‌گیری
دستگاه‌ها و مرورگرها (دست‌کم این‌ها، روی دستگاه واقعی یا device farm):

| دسته | نمونه |
| :--- | :--- |
| iOS کف | iPhone 15 با iOS 17 و 18 (کف پشتیبانی: iOS 17) |
| iOS جدید | iPhone 15 یا بالاتر با iOS 26 |
| Android ضعیف | گوشی ۳ تا ۴ گیگ با Mali یا Adreno قدیمی، Chrome و Samsung Internet |
| Android قوی | پرچم‌دار، Chrome |
| دسکتاپ | Chrome، Safari، Firefox (سطح B یا C در صورت نبود WebCodecs) |

برای هر مورد: نرخ فریم میانگین و p95، تعداد underrun صدا، حافظهٔ اوج، زمان تا اولین فریم، زمان seek، و دمای دستگاه پس از ۵ دقیقه پخش. Playwright برای Chromium با CPU throttle در CI، و اجرای دستی دورهٔ‌ای روی دستگاه واقعی. این اعداد به‌صورت RUM (بدون داده شخصی، فقط سطح موتور و آمار فریم) هم جمع‌آوری می‌شوند تا مسیر واقعی کاربران دیده شود.

### ۸.۸ معیارهای پذیرش نهایی
- ۳۰fps پایدار (p95 زیر ۴۰ms) روی iPhone 15 با iOS 17 و Android میان‌رده ۲۰۲۳ برای یک ویدیوی 1080p/30 با زیرنویس انیمیشنی.
- صفر قطع صدا با ۳ ثانیه مکث مصنوعی در main thread.
- تعامل (drag و scrub) زیر ۱۰۰ms تأخیر ظاهری.
- صفر نشتی منبع در `studio-leaks.spec.ts`.
- سقوط خودکار بین سطح‌ها بدون از دست رفتن زمان و صدا.

## ۹. فازبندی نهایی (بدون محدودیت حجم کار)

| فاز | محتوا |
| :--- | :--- |
| ۰ | profile پایه، spike Pixi در Worker، `engine-capability`، ماتریس دستگاه |
| ۱ | اصلاح‌های ارزان روی مسیر legacy (سطح C بهتر می‌شود) |
| ۲ | صدا: AudioWorklet + Audio Worker + ساعت از Worklet |
| ۳ | دیکود در Worker + پروکسی پیش‌فرض + مدیریت دیکودر |
| ۴ | رندر Pixi: سطح A سپس سطح B، با feature flag |
| ۵ | governor و چرخهٔ عمر موبایل (پس‌زمینه، context lost، صدا) |
| ۶ | filmstrip Worker |
| ۷ | RUM و تنظیم آستانه‌ها بر اساس داده واقعی |
| ۸ | (اختیاری) export با همان scene builder |

## ۱۰. نتیجه

Pixi حجم کد WebGL دست‌نویس را حذف می‌کند و با scene builder مشترک امکان حل ریشه‌ای parity را می‌دهد، ولی چهار مشکل اصلی کندی (دیکود، زیرنویس، صدا، ساعت) را خودش حل نمی‌کند. بنابراین ترتیب کار همان است: اندازه‌گیری، اصلاح‌های ارزان، صدا، بعد رندر.


## ۱۱. یافته‌های دور دوم تحقیق (رفع شک‌ها)

منبع: `research/research_notes/معماری بهینه پخش ویدیو موبایل/gap-round2-*.md`. چیزی روی دستگاه واقعی تست نشده؛ فقط مواردی که از نظر منطقی و مستند قطعی‌اند، به‌عنوان تصمیم ثبت شده‌اند.

**تصمیم‌های قطعی (بدون نیاز به تست):**
- **متن و کپشن (فارسی):** کپشن‌ها با Canvas2D و `paintDocument` موجود روی `OffscreenCanvas` رسم می‌شوند و فقط وقتی کپشن عوض شد، یک texture به Pixi آپلود می‌شود. `BitmapText` اتصال حروف عربی/فارسی ندارد و `HTMLText` به DOM نیاز دارد، پس در Worker استفاده نمی‌شوند.
- **فونت در Worker:** برای Safari، فونت با `fetch` گرفته می‌شود، با `FontFace` از `ArrayBuffer` ساخته و به `self.fonts` اضافه می‌شود (نه بارگذاری cross-origin مستقیم).
- **فریم ویدیو در Pixi:** `VideoSource` فقط `HTMLVideoElement` می‌گیرد. برای `VideoFrame` از `ImageSource` استفاده می‌شود: `source.resource = frame`، سپس `source.update()` و بعد `frame.close()` توسط خودمان. تغییر اندازه‌ی فریم باعث بازتخصیص می‌شود، پس اندازه ثابت نگه داشته شود.
- **`DOMContainer` و `AccessibilitySystem`** در Worker کار نمی‌کنند؛ دسترس‌پذیری و handleها در DOM روی main thread می‌مانند.
- **Context loss:** Pixi بعد از restore آپلود را دوباره انجام می‌دهد، اما فریمی که قبلاً `close()` شده قابل آپلود مجدد نیست؛ پس بعد از restore صحنه دوباره رسم/decode می‌شود و در صورت شکست، `Application` دوباره ساخته می‌شود.
- **WebGPU `importExternalTexture`:** روی iOS فقط از 26 هست و باگ دارد؛ مسیر پیش‌فرض WebGL با copy می‌ماند و WebGPU اختیاری است.
- **Decoder:** هر `VideoDecoder` یک MediaCodec/دیکودر سخت‌افزاری است؛ تعداد هم‌زمان کم نگه داشته می‌شود (حداکثر ۲ تا ۳ فعال، سقف سخت ۴) و `isConfigSupported` به‌تنهایی کافی نیست: برای هر کدک یک decode آزمایشی انجام می‌شود (HEVC در Safari ممکن است true بدهد و fail کند؛ VP8/VP9 روی iOS سخت‌افزاری نیست).
- **Lifecycle:** بعد از برگشت از background، decoder از نو ساخته و configure می‌شود و به keyframe قبلی seek می‌شود؛ `QuotaExceededError` در error callback انتظار می‌رود.
- **حافظه:** سقف عملی iOS حدود ۱.۵ تا ۳ گیگابایت برای هر تب است (رقم رسمی وجود ندارد)؛ بودجه‌ی ما زیر ۱ گیگابایت.

**هنوز واقعاً نامشخص (فقط همین‌ها در بنچمارک سنجیده می‌شوند):**
1. آیا `texImage2D(VideoFrame)` روی Chrome Android و Safari بدون copy است؟
2. پخش `<video>` از `File` مبتنی بر OPFS روی iOS (سابقه‌ی باگ blob-URL و Range 416 در WebKit)؛ تا تأیید، proxy کوچک در حافظه/IndexedDB.
3. شکل‌گیری حروف فارسی در `fillText` داخل Worker روی Safari 17؛ فال‌بک: رسم کپشن روی main thread و انتقال `ImageBitmap`.
4. سقف دقیق decoder هم‌زمان روی iOS.
