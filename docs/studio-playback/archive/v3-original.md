# معماری موتور پخش استودیو (نسخهٔ ۳ — WebGL2 + Worker + AudioWorklet)

> **بایگانی:** این سند پیش‌نویس تاریخی است و پلن معتبر در [`../plan.md`](../plan.md) است. اگر با آن تناقض دارد، `plan.md` ملاک است.

> **به‌روزرسانی دامنهٔ پشتیبانی:** هدف دستگاه‌های ۲۰۲۳ به بعد است (کف iOS 17 و Android 13+)؛ اشاره‌های قدیمی به iOS 16.4 در این سند اصلاح شده‌اند. برای نتیجهٔ تحقیق و معماری پیشنهادی نهایی ببینید [research/reports/معماری بهینه پخش ویدیو موبایل.md](../../research/reports/معماری بهینه پخش ویدیو موبایل.md) و [studio-playback-engine-v3-pixi.md](./v3-pixi.md).

> این سند طراحی کامل **مسیر ۳** برای حل مشکل افت فریم، کندی روی موبایل و قطع‌ووصلی صدا در پخش استودیو است و در امتداد [STUDIO_V2_PERFORMANCE.md](../../../apps/app/docs/agent-guides/STUDIO_V2_PERFORMANCE.md) و [FRONTEND_ARCHITECTURE_FULL.md](../../../apps/app/docs/agent-guides/FRONTEND_ARCHITECTURE_FULL.md) نوشته شده است.

---

## ۱. مشکلات معماری فعلی و دلیل علمی کندی و قطع‌ووصل شدن روی گوشی

بررسی کدهای فعلی در `apps/app/src/features/studio/` و `@perpix/caption-renderer` نشان می‌دهد مشکل موبایل فقط یک باگ ساده نیست، بلکه **۶ گلوگاه همزمان** روی ترد اصلی (Main Thread) و لایهٔ Canvas 2D وجود دارد که همدیگر را تشدید می‌کنند:

| علامتی که کاربر می‌بیند | ریشهٔ دقیق در کد فعلی | چرا روی گوشی فاجعه می‌شود؟ |
| :--- | :--- | :--- |
| **افت فریم شدید و کندی بوم** | `VideoSession` با `CanvasSink` (`1280px`) روی Main Thread + کپی مجدد به `displayCanvas` + رندر Konva 2D | کپی چندبارهٔ پیکسلی بین GPU و CPU/2D در هر فریم |
| **تاخیر در لمس/اسکرول و گیر کردن تصویر** | حلقهٔ `VideoSession.advance()` + `decodeFilmstrip` روی Main Thread | دیکود تمام فریم‌های جاافتاده پشت‌سرهم، قفل شدن ترد UI |
| **داغ شدن گوشی و مصرف شدید باتری/GPU** | `redrawTimed` در هر تیک `rAF` + بازسازی زیرنویس با `offscreenCaptions` در ۶۰fps | رندر مداوم ۶۰fps کل استیج و افکت‌های `shadowBlur`/`Blur` حتی وقتی تصویری عوض نشده |
| **بریدگی، کلیک و قطع‌ووصلی صدا** | `AudioPlayback.schedule` روی Main Thread با `AHEAD = 1.5s` و هزاران `AudioBufferSourceNode` | هر فریز بالای ۱.۵ ثانیه در UI، ساعت `AudioContext` را از حلقهٔ زمان‌بندی جلو می‌اندازد |
| **مکث‌های دوره‌ای صدا در آیفون قدیمی‌تر** | `fallbackPieces` در Safari < 26 هر ۸ ثانیه روی Main Thread عمل `remux` و `decodeAudioData` دارد | پالس CPU سنگین هر ۸ ثانیه داخل ترد UI |
| **قطع و شروع دوبارهٔ صدا هنگام ویرایش** | وابستگی `useEffect` صدا به کل مرجع آرایهٔ `videos` در `use-video-playback.ts` | هر تغییر در `objects` (مثلاً جابه‌جایی متن یا مختصات) صدا را `stop()` می‌کند |

### ۱.۱ دیکود و کپی چهارمرحله‌ای فریم ویدیو روی Main Thread
- در `apps/app/src/features/studio/services/video-session.ts`، کلاس `VideoSession` با `openVideo(file)` و `CanvasSink` (`PREVIEW_MAX_SIDE = 1280`, `poolSize: 2`) **روی ترد اصلی UI** اجرا می‌شود.
- هر فریم ویدیو ۴ مرحله هزینه و کپی دارد:
  1. دیموکس از `BlobSource` و دیکود WebCodecs در `CanvasSink`
  2. رسم/اسکیل در بافر `1280px` داخل `CanvasSink`
  3. کپی دوباره با `context.drawImage(frame.canvas, ...)` روی `displayCanvas` (`objects/video/video-display.ts`)
  4. فراخوانی `onFrame()` ← `layerRef.current?.batchDraw()` (`hooks/use-video-playback.ts`) و رسم مجدد کل لایهٔ Konva 2D روی یک Stage بزرگ (`area + 2 * OVERSCAN` با `pixelRatio` تا `2` در `hooks/use-canvas-fit.ts` و `components/design-canvas.tsx`).
- علاوه بر این، `VideoSession.advance()` (`services/video-session.ts`) برای رسیدن به `time` در حلقهٔ `for (;;)` همهٔ فریم‌های میانی را پشت‌سرهم دیکود می‌کند و تنها اگر پرش تک‌مرحله‌ای از `MAX_CATCH_UP = 1` ثانیه بیشتر شود ریست می‌شود. روی گوشی‌های ضعیف یا ویدیوهای 60fps که دیکودر عقب می‌افتد، این حلقه CPU را ۱۰۰٪ اشغال می‌کند.

### ۱.۲ ساخت Filmstrip تایم‌لاین روی Main Thread
- در `apps/app/src/features/studio/hooks/use-filmstrips.ts`، تابع `decodeFilmstrip` هنگام باز شدن طرح یا اضافه شدن ویدیو، تا `MAX_FRAMES = 40` فریم را با `CanvasSink.canvasesAtTimestamps` **روی ترد اصلی** دیکود می‌کند.
- این کار همزمان با شروع پخش یا تعامل کاربر، ترد اصلی را مسدود کرده و هم به افت فریم بوم و هم به تاخیر در زمان‌بندی صدا دامن می‌زند.

### ۱.۳ بازطراحی بی‌مورد ۶۰fps در Konva 2D و زیرنویس
- در `apps/app/src/features/studio/hooks/use-canvas-playback.ts`، تابع `redrawTimed` روی هر تیک `requestAnimationFrame` به‌محض مرئی بودن هر شیء `live: true` (`video` یا `caption`) دستور `layer.batchDraw()` می‌دهد — حتی در فریم‌هایی که ویدیوی ۳۰fps فریم تازه‌ای تولید نکرده باشد!
- در `apps/app/src/features/studio/objects/caption/caption-painter.ts`، مقدار `timeMs` در هر تیک یک عدد اعشاری جدید است (`(object.offset + Math.max(0, time - object.start)) * 1000`). در نتیجه شرط `drawing.last?.timeMs !== timeMs` همیشه `true` است و `offscreenCaptions.render(timeMs)` (`packages/caption-renderer/src/offscreen.ts` و `renderer.ts`) در هر فریم کل بوم Konva جداگانهٔ زیرنویس را با محاسبهٔ انیماتورها، `shadowBlur` و فیلتر `Blur` رندر کرده و سپس تصویر کامل آن را روی لایهٔ اصلی 2D Konva کپی می‌کند.
- چون Konva از **Canvas 2D** استفاده می‌کند (نه شیدر WebGL/GPU)، آپلود مداوم دو `HTMLCanvasElement` حجیم (بوم ویدیو + بوم زیرنویس) در بافر `pixelRatio = 2` روی GPU/مرورگر موبایل گلوگاه پهنای‌باند حافظه ایجاد می‌کند.

### ۱.۴ گسستگی و قطع‌ووصلی صدا (`AudioPlayback` + `audioPieces`)
- در `apps/app/src/features/studio/services/audio-buffers.ts` و `audio-playback.ts`:
  - دیکود صدا روی **Main Thread** اجرا می‌شود. در مسیر WebCodecs (`AudioBufferSink`) برای هر فریم صوتی (تقریباً هر ۲۱ میلی‌ثانیه در AAC) یک `AudioBufferSourceNode` تازه با `createBufferSource()` ساخته و زمان‌بندی می‌شود.
  - حلقهٔ `schedule` با پنجرهٔ پیش‌خوانِ کوچک `AHEAD = 1.5` ثانیه و `await sleep(WAIT)` (`100ms`) روی ترد اصلی پیش می‌رود. هر وقت ترد اصلی به‌خاطر Konva/دیکود/GC بیش از ۱.۵ ثانیه مکث کند، ساعت سخت‌افزاری `context.currentTime` جلو می‌زند و حلقهٔ Main Thread جا می‌ماند (`at < context.currentTime`)؛ این باعث جاافتادن تکه‌های صدا، پرش و کلیک صوتی می‌شود.
  - در مرورگرهای بدون `AudioDecoder` (سافاری پیش از ۲۶، یعنی iOS 17 و ۱۸)، مسیر `fallbackPieces` هر `SEGMENT = 8` ثانیه روی ترد اصلی یک MP4 تازه `remux` کرده (`Mp4OutputFormat` + `EncodedPacketSink`) و `decodeAudioData` صدا می‌زند که پالس لگ دوره‌ای ایجاد می‌کند.
- همچنین در `hooks/use-video-playback.ts` آرایهٔ `videos` (که با هر تغییر `objects` مرجع جدید می‌گیرد) در آرایهٔ وابستگی‌های `useEffect` صدا قرار دارد؛ بنابراین ویرایش هر شیء سند هنگام پخش می‌تواند افکت را پاک‌سازی (`audio.stop()`) و صدا را قطع کند.

### ۱.۵ چرا پیاده‌سازی فعلی با سند معماری Studio v2 فاصله افتاد؟
در [STUDIO_V2_PERFORMANCE.md](../../../apps/app/docs/agent-guides/STUDIO_V2_PERFORMANCE.md) (§۳، §۴ و §۶) از ابتدا طراحی درست پیش‌بینی شده بود (دیکود در Media Worker، آزادسازی فوری `VideoFrame.close()`، کش لایه‌های ثابت، و رندر GPU)، اما هنگام پیاده‌سازی اولیهٔ ویدیو، `VideoSession`، `AudioPlayback` و `useFilmstrips` همگی روی Main Thread و درون چرخهٔ Konva 2D قرار گرفتند. معماری زیر، سیستم را دقیقاً به مسیر اصولی و استاندارد برمی‌گرداند.

---

## ۲. اصول و هدف‌های معماری نسخهٔ ۳

1. **جداسازی کامل پخش از Main Thread:** ترد اصلی فقط UI، تایم‌لاین، دریافت ورودی کاربر و دستگیره‌های انتخاب (در حالت مکث/ویرایش) را مدیریت می‌کند.
2. **Zero-Copy تا جای ممکن روی GPU:** فریم‌های ویدیو به‌صورت `VideoSample` / `VideoFrame` مستقیم به تکسچر **WebGL2** (`gl.texImage2D`) می‌روند و بلافاصله `close()` می‌شوند؛ بدون `CanvasSink` و بدون `displayCanvas`.
3. **صدای ایزوله و ضدضربه:** دیکود و میکس صدا در **Audio Worker** و تغذیهٔ آن از طریق **Ring Buffer** به **AudioWorklet** (ترد بلادرنگ صدا، بدون تخصیص حافظه در حلقهٔ رندر).
4. **حفظ سازگاری کامل با Export و مدل سند:** `DesignDocument`، `paintDocument` (`model/paint-document.ts`)، `exportVideo` (`workers/export-video.ts`) و `@perpix/caption-renderer` حفظ می‌شوند.
5. **پشتیبانی از iOS 17+ و Android 13+ (دستگاه‌های ۲۰۲۳ به بعد):**
   - عدم نیاز اجباری به `SharedArrayBuffer` / هدرهای COOP/COEP (استفاده از `MessagePort` با `Float32Array` Transferable به‌عنوان مسیر پیش‌فرض و `SharedArrayBuffer` فقط در صورت `crossOriginIsolated`).
   - استفاده از **WebGL2 روی `OffscreenCanvas`** (در Worker از Safari 17 و وابسته به OS 17 به بعد؛ Safari 16.4 فقط OffscreenCanvas دوبعدی داشت و در دامنهٔ پشتیبانی نیست؛ و در Chrome Android) به‌جای وابستگی انحصاری به WebGPU.
   - پشتیبانی از هر دو مسیر `AudioDecoder` (Chrome / Safari 26+) و fallback برای Safari 17 و 18.
   - رعایت بودجهٔ حافظهٔ موبایل و ثبت تمام منابع در `ledger` (`services/resource-ledger.ts`).

---

## ۳. نمای کلی معماری و ارتباط Threadها

```text
┌───────────────────────────── MAIN THREAD (UI فقط) ─────────────────────────────┐
│  React + Timeline + Playhead (rAF) + AudioContext (AudioWorkletNode)           │
│                                                                                │
│  DesignCanvas:                                                                 │
│   ├─ <figure> (پس‌زمینهٔ CSS طرح)                                             │
│   ├─ <canvas> خروجی WebGL2 (انتقال‌یافته با transferControlToOffscreen)         │
│   └─ <Stage> شفاف Konva (فقط در Pause/Edit: انتخاب، درگ، SnapGuides،          │
│      SelectionTransformer، OverflowGhostLayer؛ در Play بدون batchDraw)         │
└──────────┬─────────────────────────────┬────────────────────────▲──────────────┘
           │                             │                        │
           │ MessagePort (PCM Transfer)  │ DocSnapshot / Time /   │ clock() =
           │ یا SharedArrayBuffer        │ Resize / Visibility    │ context.currentTime
           ▼                             ▼                        │
┌──────────────────────────┐  ┌───────────────────────────────────┴──────────────┐
│   AUDIO WORKLET THREAD   │  │              PLAYBACK RENDER WORKER              │
│  AudioWorkletProcessor   │  │  1) Media Decode (VideoSampleSink روی OPFS)      │
│   - Ring Buffer استریو   │  │     ← بودجهٔ حافظهٔ محدود + Frame Dropping       │
│     (ظرفیت ۴ تا ۶ ثانیه) │  │     ← آپلود مستقیم VideoFrame به WebGLTexture    │
│   - process() کاملاً     │  │     ← sample.close() بلافاصله پس از آپلود       │
│     Zero-Allocation      │  │  2) Caption Texture (offscreenCaptions در Worker)│
│   - Crossfade کوتاه هنگام │  │     ← رندر در نرخ مؤثر (حداکثر ۳۰fps) یا تغییر   │
│     Seek/Start برای حذف  │  │  3) Static Objects Texture Cache (Text/Icon)    │
│     کلیک صوتی           │  │     ← رسم یک‌باره روی OffscreenCanvas 2D        │
└──────────▲───────────────┘  │  4) WebGL2 Compositor                            │
           │ PCM Float32      │     ← شیدر یکپارچه (Transform، Clip، Opacity،    │
           │ (بافر ۰.۲۵–۰.۵s) │       Animation Pose، Corner/Crop آینده)         │
┌──────────┴───────────────┐  └──────────────────────────────────────────────────┘
│       AUDIO WORKER       │
│  - خواندن فایل از OPFS   │  ┌──────────────────────────────────────────────────┐
│  - AudioDecoder / Fallback│ │                FILMSTRIP WORKER                  │
│  - میکس کلیپ‌ها + Volume │ │  - استخراج فریم‌های تایم‌لاین خارج از ترد اصلی   │
└──────────────────────────┘  └──────────────────────────────────────────────────┘
```

---

## ۴. قرارداد دقیق زیرسیستم‌ها و فایل‌ها

تمام فایل‌ها در `apps/app/src/features/studio/` مطابق لایه‌بندی `FRONTEND_ARCHITECTURE_FULL.md` (§۲) قرار می‌گیرند:

### ۴.۱ زیرسیستم صدا (`audio-ring-buffer.ts`, `audio.worker.ts`, `audio-worklet.ts`, `audio-engine.ts`)

| فایل | مسئولیت | قرارداد و قواعد |
| :--- | :--- | :--- |
| `model/audio-ring-buffer.ts` | ساختار خالص Ring Buffer (تست‌پذیر در Vitest) | بافر دایره‌ای استریو `Float32Array` با نشانگر `readIndex` / `writeIndex`، بدون تخصیص حافظه هنگام خواندن/نوشتن، پشتیبانی از `fillZero` در Underrun |
| `workers/audio-worklet.ts` | `AudioWorkletProcessor` ثبت‌شده با نام `"studio-audio-output"` | ورودی: `Float32Array`های ۲کاناله از طریق `port.onmessage` (یا `SharedArrayBuffer`). در `process()` فقط کپی به `outputs[0]` انجام می‌دهد؛ هنگام `seek`/`stop` یک ramp کوتاه (۵ms) برای جلوگیری از پاپ/کلیک اعمال می‌کند |
| `workers/audio.worker.ts` | دیکود و میکس کلیپ‌های صوتی از `Blob` / OPFS | ورودی: `{ clips, fromTime, sampleRate, generation }`. خروجی: چانک‌های میکس‌شدهٔ `Float32Array` (۲ کانال، حدود ۴۰۹۶ تا ۸۱۹۲ نمونه ≈ ۸۵–۱۷۰ms در ۴۸kHz) با `Transferable`. هدف بافر پیش‌خوان: ۳ تا ۴ ثانیه جلوتر از ساعت |
| `services/audio-engine.ts` | جایگزین `AudioPlayback` روی Main Thread | مدیریت `AudioContext({ latencyHint: "playback" })`، تنظیم `navigator.audioSession.type = "playback"` برای iOS، بارگذاری یک‌بارهٔ `audioWorklet.addModule(...)`، ثبت در `ledger.open("audio-context")` و `ledger.open("worker")` |

#### جزئیات حیاتی مسیر Safari < 26 (بدون `AudioDecoder`):
- در مرورگرهایی که `typeof AudioDecoder === "undefined"` است (`audio-buffers.ts`)، عمل `remux` به MP4 کوتاه در `audio.worker.ts` انجام می‌شود و فقط بایت‌های سبک به `AudioContext.decodeAudioData` (در `audio-engine.ts`) سپرده می‌شود یا `OfflineAudioContext` قطعهٔ ۸ثانیه‌ای را دیکود کرده و PCM خروجی را یک‌جا به Worklet می‌فرستد. به این ترتیب حتی در iOS 16–18 هم ترد اصلی درگیر `remux` نمی‌شود و هیچ `AudioBufferSourceNode` میکروسکوپی ساخته نمی‌شود.

#### جلوگیری از قطع صدا هنگام ویرایش غیرصوتی سند:
- `usePlaybackEngine` فهرست کلیپ‌های صوتی را با امضای پایدار (`id|mediaId|start|duration|offset|volume`) مقایسه می‌کند؛ جابه‌جا کردن زیرنویس، متن، یا مختصات `x/y` ویدیو روی بوم باعث ارسال مجدد یا `stop()` شدن صدا نمی‌شود.

---

### ۴.۲ زیرسیستم دیکود ویدیو و کامپوزیتور GPU (`playback.worker.ts`, `webgl-compositor.ts`, `texture-cache.ts`)

| فایل | مسئولیت | قرارداد و قواعد |
| :--- | :--- | :--- |
| `renderer/webgl-compositor.ts` | رندرر خالص WebGL2 روی `OffscreenCanvas` | بدون وابستگی به DOM/React/Konva. یک برنامه شیدر Quad (با پشتیبانی از ماتریس تبدیل 3×3، `u_opacity`، `u_texTransform` برای UV/crop، و رندر alpha-premultiplied) |
| `renderer/texture-cache.ts` | چرخه عمر `WebGLTexture`ها | نگهداری حداکثر N تکسچر فعال؛ هنگام حذف شیء یا بستن ادیتور `gl.deleteTexture()` اجباری است. برای ویدیو یک تکسچر به ازای هر `video.id` بازاستفاده می‌شود (`texImage2D`) |
| `renderer/layer-composer.ts` | زمان‌بندی رندر اشیای یک فریم در Worker | محاسبهٔ `poseAt(object, time)`، مرتب‌سازی از پایین به بالا، تشخیص تغییر (Dirty Check)؛ اگر نه ویدیو فریم تازه داشته، نه انیمیشن حرکت کرده و نه زیرنویس عوض شده، فریم WebGL دوباره رسم نمی‌شود |
| `workers/playback.worker.ts` | مغز پخش در Worker | دریافت `OffscreenCanvas`، نگهداری `VideoSampleSink` (با `mediabunny`) برای هر ویدیوی فعال، اجرای `offscreenCaptions` در Worker، رندر اشیای ثابت روی `OffscreenCanvas` 2D و آپلود به تکسچر WebGL |
| `services/playback-engine.ts` | پل Main Thread به `playback.worker.ts` | مدیریت `transferControlToOffscreen()`، همگام‌سازی سبک تغییرات سند، ارسال `tick(time, playing)`، شمارش منابع با `ledger.open("worker")` |

#### قوانین عملکرد و حافظه در `playback.worker.ts`:

1. **رزولوشن تطبیقی روی موبایل:**
   - عرض و ارتفاع بافر WebGL2 برابر `Math.min(paperWidth * dpr, MAX_PREVIEW_SIDE)` است؛ در موبایل هنگام پخش، `PREVIEW_MAX_DPR = 1.5` و سقف `PREVIEW_MAX_SIDE = 960` (برای فریم 9:16 حدود `540×960`) کافی و بسیار سبک‌تر از `1280px` با `pixelRatio = 2` است.
2. **مدیریت `VideoSample` / `VideoFrame` و جلوگیری از OOM:**
   - با `VideoSampleSink` از `mediabunny`، هر نمونه بلافاصله با `sample.toVideoFrame()` یا `sample.draw` به `gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, frame)` منتقل و **در بلوک `finally` فوراً `frame.close()` و `sample.close()`** می‌شود.
   - اگر فاصلهٔ `sample.timestamp` تا `targetTime` منفی و از یک فریم بیشتر باشد (عقب‌افتادگی دیکود روی گوشی ضعیف)، بدون آپلود به GPU بلافاصله `close()` می‌شود؛ و اگر عقب‌افتادگی از `MAX_CATCH_UP = 0.6s` بگذرد، iterator از `targetTime` مجدداً باز می‌شود تا روی نزدیک‌ترین keyframe بپرد و CPU قفل نشود.
3. **بهینه‌سازی `offscreenCaptions` در Worker:**
   - از آنجا که `packages/caption-renderer/src/offscreen.ts` از قبل محیط Worker (`typeof document === "undefined"`) را با `OffscreenCanvas` پشتیبانی می‌کند، مستقیماً داخل `playback.worker.ts` اجرا می‌شود.
   - برای جلوگیری از رندر ۶۰fps بدون نیاز، رندر زیرنویس به شبکهٔ زمانی `Math.round(timeMs / 33)` (~۳۰fps یا هماهنگ با تغییر کلمه/انیمیشن) کوانتیزه می‌شود و خروجی فقط در صورت تغییر واقعی `renderKey` به تکسچر WebGL آپلود می‌شود.
   - اگر `timeMs` خارج از همهٔ صفحات زیرنویس باشد (`!pageAt(...)`)، هیچ رندر و آپلودی انجام نمی‌شود.
4. **رندر اشیای ثابت (`text`، `icon`):**
   - پینترهای موجود (`objects/painters.ts`) در Worker یک‌بار روی یک `OffscreenCanvas` کوچک به اندازهٔ واقعی نمایش شیء (`width × height × scale`) رسم می‌شوند و به‌عنوان `WebGLTexture` کش می‌مانند تا زمانی که خود شیء تغییر کند.
   - فونت‌های موردنیاز (`loadTextFont`) هنگام راه‌اندازی Worker در `FontFace` / `self.fonts` بارگذاری می‌شوند.

---

### ۴.۳ لایهٔ تعامل روی Main Thread (`design-canvas.tsx` و Konva سبک)

برای اینکه ویژگی‌های تعاملی فعلی (انتخاب، درگ، چرخش، `useCanvasSnapping`، `SelectionTransformer`، `OverflowGhostLayer`) بدون بازنویسی کامل از دست نروند، نقش‌ها این‌گونه تقسیم می‌شوند:

| حالت | بوم WebGL2 (`OffscreenCanvas`) | لایهٔ Konva روی Main Thread |
| :--- | :--- | :--- |
| **در حال پخش (`playing === true`)** | کل صحنه (ویدیوها + اشیای ثابت + زیرنویس + انیمیشن‌ها) را روی GPU می‌کشد | هیچ `batchDraw()` در `rAF` ندارد؛ `objectsLayer` پنهان است و فقط در صورت نیاز کادر انتخاب یا با `opacity: 0` بی‌صدا می‌ماند |
| **مکث و عادی (`playing === false`, بدون درگ)** | فریم دقیق لحظهٔ `playhead.time` را نشان می‌دهد (Scrubbing دقیق) | لایهٔ Hit-Test شفاف (`fill="transparent"`) روی اشیا برای کلیک و `SelectionTransformer` + `OverflowGhostLayer` (بدون کشیدن ویدیو یا متن داخل Konva) |
| **هنگام درگ/تغییر اندازه یک شیء** | پیش‌نمایش موقت آن شیء را پنهان یا هم‌تراز نگه می‌دارد (یا ماتریس live می‌گیرد) | فقط همان شیء انتخاب‌شده و `SnapGuides` را نرم جابه‌جا می‌کند؛ پس از `onDragEnd` سند جدید به Worker می‌رود |

نکته: با این جداسازی، `DisplayCanvas` (`video-display.ts`) و `VideoContent` دیگر نیازی به رسم پیکسل ویدیو در Konva ندارند و فقط یک مستطیل شفاف برای Hit-Testing (و وضعیت `missing`/`unsupported` هنگام نبود فایل) نگه می‌دارند.

---

### ۴.۴ ساخت Filmstrip تایم‌لاین در Worker (`filmstrip.worker.ts`)

- منطق `decodeFilmstrip` از `hooks/use-filmstrips.ts` به `workers/filmstrip.worker.ts` منتقل می‌شود.
- Worker فریم‌های کوچک تایم‌لاین (`BAR_HEIGHT * 2`) را با `OffscreenCanvas` استخراج کرده و به‌صورت آرایهٔ `ImageBitmap[]` (Transferable) به هوک تحویل می‌دهد تا با `ledger.open("bitmap")` ردیابی و هنگام بستن طرح `bitmap.close()` شوند.

---

## ۵. همگام‌سازی زمان (Master Clock) و Scrubbing

1. **پخش با صدای فعال:**
   - `AudioEngine.time()` (`context.currentTime - baseTime`) ساعت مرجع است (`playhead.clock`).
   - در هر `rAF` روی Main Thread، `Playhead` زمان فعلی را می‌خواند و از طریق یک پیام سبک `{ type: "tick", time, playing: true }` (یا بدون ارسال پیام تکراری، با پیش‌بینی ساعت در Worker + همگام‌سازی دوره‌ای هر ~۱۰۰ms) به `playback.worker.ts` می‌دهد.
   - **پیشنهاد دقیق‌تر:** در حالت Play، `playback.worker.ts` خودش `requestAnimationFrame` (که در Workerهای مدرن پشتیبانی می‌شود؛ برای Safari 17+ که هدف ماست، وضعیت دقیق باید روی دستگاه واقعی تأیید شود) اجرا کند و Main Thread فقط هنگام تغییر وضعیت (`play`/`pause`/`seek`) و اصلاح رانش ساعت (هر ~۲۵۰ms) پیام بفرستد. این کار حتی ترافیک `postMessage` در ۶۰fps را صفر می‌کند.
2. **پخش بدون صدا:** `performance.now()` در Worker مرجع زمان است.
3. **Scrubbing (کشیدن نوار زمان):**
   - روی `seek(time)` با **Coalescing** (فقط آخرین `time` در صف نگه‌داشته می‌شود؛ اگر یک seek هنوز در حال دیکود است، seekهای میانی دور ریخته می‌شوند) تا کشیدن سریع انگشت روی تایم‌لاین گوشی صف دیکود را انباشته نکند.

---

## ۶. فازبندی پیاده‌سازی و معیار پذیرش هر فاز

### فاز ۱: صدای ایزوله (`AudioWorklet` + `Audio Worker`)
- **فایل‌ها:** `model/audio-ring-buffer.ts`، `workers/audio-worklet.ts`، `workers/audio.worker.ts`، `services/audio-engine.ts`، اتصال به `hooks/use-video-playback.ts`.
- **تست و معیار پذیرش:**
  - تست واحد Ring Buffer در Vitest (`write`/`read`/wrap-around/underrun).
  - ثبات صدا حتی با تحمیل تأخیر مصنوعی ۳ ثانیه‌ای روی Main Thread (بدون بریدگی).
  - پاس شدن تست‌های `studio-video.spec.ts` و `studio-leaks.spec.ts` (۰ منبع نشتی در `ledger`).

### فاز ۲: انتقال دیکود ویدیو و Filmstrip به Worker
- **فایل‌ها:** `workers/filmstrip.worker.ts`، به‌روزرسانی `hooks/use-filmstrips.ts`، انتقال `VideoSession` به Worker با `VideoSampleSink` + Frame Dropping و Seek Coalescing.
- **تست و معیار پذیرش:**
  - عدم مسدود شدن تعامل تایم‌لاین/درگ هنگام باز کردن ویدیو و ساخت Filmstrip.
  - آزادسازی قطعی `VideoSample` / `VideoFrame` و `ImageBitmap` (بررسی با `studio-leaks.spec.ts`).

### فاز ۳: کامپوزیتور WebGL2 روی `OffscreenCanvas` + زیرنویس در Worker
- **فایل‌ها:** `renderer/webgl-compositor.ts`، `renderer/texture-cache.ts`، `renderer/layer-composer.ts`، `workers/playback.worker.ts`، `services/playback-engine.ts`، `hooks/use-playback-engine.ts`، به‌روزرسانی `components/design-canvas.tsx` و `hooks/use-canvas-playback.ts`.
- **تست و معیار پذیرش:**
  - تست parity تصویری بین خروجی WebGL2 پیش‌نمایش و `paintDocument` (`render-parity.spec.ts`) برای ویدیوی چرخیده (`portrait-rot90.mp4`)، متن، آیکون، شفافیت، انیمیشن و زیرنویس فارسی.
  - عدم افت فریم در پخش همزمان ویدیو + زیرنویس انیمیشنی در پروفایل CPU 4× Throttle در Chromium و تست واقعی روی گوشی iOS/Android.
  - حذف کامل `batchDraw()` ۶۰fps در حین پخش از لایهٔ Konva.

### فاز ۴: پروکسی ویدیوی موبایل و بودجهٔ حافظه (اختیاری / تکمیلی)
- **هدف:** پشتیبانی روان از ویدیوهای 4K/60fps ضبط‌شده با آیفون/پرچم‌دارها.
- **طراحی:** هنگام ایمپورت محلی، اگر رزولوشن > 1080p یا نرخ فریم > 30fps بود، در Worker پس‌زمینه یک نسخهٔ Proxy سبک (`540p` یا `720p` با فاصلهٔ Keyframe هر ۱ ثانیه برای Scrubbing فوری) در مسیر OPFS طرح (`designs/<id>/proxy/<mediaId>`) ساخته می‌شود. پیش‌نمایش از Proxy می‌خواند و `exportVideo` همچنان از فایل اصلی (`designs/<id>/media/<mediaId>`) خروجی می‌گیرد.

---

## ۷. محدودیت‌ها و ریسک‌های فنی شناخته‌شده

1. **`OffscreenCanvas` با WebGL2 روی Safari 17 و ۱۸:** در برخی نسخه‌های iOS 17، بافر `WebGL2` روی `OffscreenCanvas` هنگام تغییر سایز مکرر می‌تواند context lost بدهد. راه‌حل:
   - تغییر سایز با `debounce` و تغییر ندادن `canvas.width/height` هنگام باز/بسته شدن نرم پنل‌ها مگر در تغییر واقعی ابعاد کاغذ.
   - گوش دادن به `webglcontextlost` / `webglcontextrestored` و بازسازی خودکار تکسچرها از کش سند.
2. **حافظهٔ Safari برای بوم و تکسچر (`releaseDisplayCanvas`):** iOS سهمیهٔ سخت‌گیرانه‌ای برای حافظهٔ بوم دارد؛ بنابراین در `texture-cache.ts` و `offscreenCaptions` هیچ بوم `2D` و تکسچر اضافی نباید پس از حذف شیء یا خروج از ادیتور زنده بماند.
3. **یافته‌های دور دوم تحقیق (جزئیات در `docs/research/reports/`):**
   - `isConfigSupported` کافی نیست؛ برای هر کدک decode آزمایشی انجام شود (HEVC در Safari ممکن است true بدهد و fail شود؛ VP8/VP9 روی iOS سخت‌افزاری نیست).
   - تعداد decoder هم‌زمان کم نگه داشته شود (۲–۳ فعال، سقف ۴). بعد از background، decoder از نو ساخته و به keyframe قبلی seek شود؛ بودجه‌ی حافظه زیر ۱ گیگابایت.
   - کپشن فارسی با Canvas2D رسم و به‌صورت texture آپلود شود (نه `BitmapText`/`HTMLText`)؛ فونت در Worker با `fetch` + `FontFace` + `self.fonts`.
   - پخش `<video>` از فایل OPFS روی iOS و zero-copy بودن `texImage2D(VideoFrame)` هنوز نامشخص‌اند و باید در محک سنجیده شوند.
4. **سیاست وابستگی‌ها (`AGENTS.md`):** این طراحی تماماً با ابزارهای موجود در `package.json` (`mediabunny`، `@perpix/caption-renderer`، `comlink`، WebGL2، `AudioWorklet`) قابل اجراست و نیاز به نصب هیچ پکیج خارجی جدیدی ندارد.
