# Studio v2 – معماری فنی و پرفورمنس ادیتور گرافیک و ویدیو

این سند مرجع معماری، مدیریت حافظه، پایپ‌لاین رندر و استانداردهای توسعه‌ی Studio v2 است: ادیتور ترکیب تصویر و
ویدیو (Canvas + Timeline) بر پایه‌ی `react`، `konva`، `jotai`، `gsap`، `zod` و `mediabunny`. پیش از هر تغییری در
`src/features/studio-v2` این سند و بخش‌های مربوط در `FRONTEND_ARCHITECTURE_FULL.md` را بخوان.

**هدف‌ها:**
- ۶۰fps در محیط تعاملی.
- رندر قطعی در خروجی ویدیو، **روی دستگاه کاربر، از جمله گوشی**.
- export تا **4K و ۶۰fps** هر جا دستگاه توانش را دارد.
- export که با بسته شدن تب از دست نمی‌رود و از همان نقطه ادامه پیدا می‌کند.
- هیچ کرش مرورگر بر اثر کمبود حافظه (OOM).

SEO اهمیتی ندارد. دسترسی‌پذیری با کیبورد و screen reader و RTL حفظ می‌شود، چون هزینه‌ی پرفورمنسی ندارد.

**مرورگرهای هدف** (هر چیز دیگری fallback دارد):
- Chrome و Edge نسخه‌ی ۱۲۱ به بعد، روی دسکتاپ و اندروید
- Safari نسخه‌ی ۲۶ به بعد، روی macOS و iOS
- Firefox: پشتیبانی می‌شود، با fallback

> **راهنمای اجرایی:** «چه چیز، در کدام فایل، با کدام تست» در [STUDIO_V2_IMPLEMENTATION.md](STUDIO_V2_IMPLEMENTATION.md) است.
> هر جا آن راهنما با این سند فرق دارد (بخش ۱ آن: بدون پوشه‌ی `core/`، انیمیشن با preset، قطعه = یک رکورد، MP4 استاندارد،
> فرمول سرعت، سطح AV1، `lru-cache` فقط با اولین کش واقعی)، **راهنمای اجرایی ملاک است** چون با کد واقعی نوشته شده.
>
> **وضعیت:** این سند **معماری هدفِ ریفکتور کامل** Studio v2 است. فاصله‌ی کد فعلی تا هدف در بخش ۱۴ آمده. هر جا کد
> با سند فرق دارد، سند ملاک است و کد در فاز مربوط عوض می‌شود. هر عدد پرفورمنسی در این سند **هدف** است، نه نتیجه‌ی
> اندازه‌گیری، مگر اینکه صریحاً «اندازه‌گیری شد» نوشته شده باشد.

---

## ۱. اصول بنیادین

1. **جداسازی viewport تعاملی از موتور export (dual pipeline).**
   - `konva` و `react-konva` فقط سه کار دارند: رندر تعاملی، دستگیره‌های Transformer و گرفتن ورودی در main thread.
   - Konva هرگز وارد worker نمی‌شود و برای رندر نهایی استفاده نمی‌شود.
2. **منبع حقیقت واحد.**
   - کل پروژه یک سند JSON خالص است که با `zod` اعتبارسنجی می‌شود: صفحه‌ها، لایه‌ها، کلیپ‌های ویدیو و صدا،
     انیمیشن‌ها و افکت‌ها.
   - در state یک atom سند است (بخش ۲ب).
   - Konva و موتور export هر دو از همین سند می‌خوانند.
3. **انتقال بدون کپی و ذخیره‌سازی بیرون از RAM.**
   - داده‌ی تصویری بین threadها فقط با Transferable جابه‌جا می‌شود (`ImageBitmap`، `VideoFrame`، `ArrayBuffer`).
   - هیچ رسانه‌ی حجیمی در RAM نگه داشته نمی‌شود. جای ذخیره‌ی هر نوع داده در بخش ۵ آمده (IndexedDB یا OPFS).
4. **رندر قطعی بر پایه‌ی زمان.**
   - وضعیت هر المان در لحظه‌ی *t* یک تابع خالص از سند و *t* است.
   - export به `requestAnimationFrame` یا سرعت سیستم وابسته نیست.
   - همین اصل باعث می‌شود هر قطعه‌ی export مستقل رندر شود، و قابل ادامه و موازی باشد.
5. **محتوا روی canvas، کنترل در DOM.**
   - طرح و لیست‌هایی که با طرح بزرگ می‌شوند روی canvas کشیده می‌شوند: ردیف‌های تایم‌لاین، خط‌کش، گرید آیکون و
     thumbnail.
   - دکمه، فرم، منو، dialog و ورودی متن DOM می‌مانند (`@perpix/ui`)، به‌خاطر IME فارسی، RTL، focus و screen reader.
   - هر ویجت canvas یک لیست DOM پنهان برای کیبورد دارد (نمونه: `ClipList`).
6. **هسته مستقل از فریم‌ورک.** منطق در TypeScript خالص است (`features/studio-v2/core/`). React، Jotai، Konva،
   comlink، WebGPU و HTTP فقط adapter هستند.
7. **تصمیم پرفورمنسی با اندازه‌گیری.** ساختار پیچیده‌تر (index مکانی، atom جدا برای هر المان، WebGPU برای یک
   مسیر) فقط وقتی اضافه می‌شود که پروفایل روی دستگاه هدف نیازش را نشان دهد. **port از اول ساخته می‌شود، adapter
   سنگین فقط با اندازه‌گیری.**

### ۱.۱ SOLID

| اصل | معنی | نمونه |
|---|---|---|
| **S** | هر ماژول یک دلیل برای تغییر دارد. | history از ذخیره‌سازی خبر ندارد. autosave از undo خبر ندارد. |
| **O** | نوع المان، افکت یا backend رندر جدید بدون تغییر هسته اضافه می‌شود. | registry المان‌ها. adapter برای هر port. |
| **L** | هر adapter قرارداد port را کامل رعایت می‌کند. | رندرر Canvas2D و WebGPU فریم یکسان (با تلرانس) می‌دهند. suite تست مشترک. |
| **I** | portها کوچک‌اند. | `HistoryReader` جدا از `HistoryWriter`. |
| **D** | هسته به port وابسته است. | export به `ChunkStore` وابسته است، نه به IndexedDB. |

port فقط در یکی از این دو حالت ساخته می‌شود (قاعده‌ی سه در `AGENTS.md`):
- دو پیاده‌سازی واقعی دارد.
- مرز تست، worker یا کتابخانه است.

### ۱.۲ portها

| Port | قرارداد | adapterها |
|---|---|---|
| `HistoryStore<T>` | `present`، `apply(recipe, key?)`، `undo()`، `redo()`، `subscribe()` | immer + Jotai (موجود) |
| `DocumentRepository` | `save({ document \| patches, revision }) → revision` | HTTP فعلی (`PUT` با `revision`). بعداً `PATCH` تفاضلی و IndexedDB آفلاین |
| `Clock` | `now() → seconds`، `start(at)`، `stop()` | `performance.now()` برای طرح بی‌صدا. `AudioContext.currentTime` برای طرح با صدا |
| `FrameRenderer` | `render(document, time, target)` | Canvas2D (`OffscreenCanvas`). WebGPU |
| `ChunkStore` | `put(jobId, index, packets, manifest)` اتمیک، `list(jobId)`، `read(jobId, index)`، `clear(jobId)` | IndexedDB |
| `SpatialIndex` | `load`، `update`، `remove`، `search(box)` | خطی (موجود). `rbush` فقط با اندازه‌گیری |
| `DesignAssistant` | `propose(prompt, document) → SemanticAction[]` | API هوش مصنوعی backend |

---

## ۲. مدل داده، state و تاریخچه

### الف) اسکیمای سند (`zod`)

سند دو بخش دارد:
- **Timeline Tracks:** زمان‌بندی، برش و صدا.
- **Scene Elements:** مکان، استایل و انیمیشن.

هر نوع المان یک عضو از یک **discriminated union روی `type`** است. فیلدهای مخصوص هر نوع فقط در خود آن نوع می‌آیند
(مثلاً `trimStart` و `assetId` فقط در ویدیو و صدا). کلید keyframeها enum ویژگی‌های قابل انیمیشن است، نه رشته‌ی آزاد.

```ts
import { z } from "zod";

export const AnimatableProperty = z.enum(["x", "y", "width", "height", "rotation", "opacity", "scale"]);

export const KeyframeSchema = z.object({
  time: z.number().nonnegative(), // نسبت به شروع کلیپ، به ثانیه
  value: z.number(),
  easing: z.enum(["linear", "easeIn", "easeOut", "easeInOut", "cubicBezier"]),
  bezier: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(),
});

const ElementBase = z.object({
  id: z.string(),
  trackId: z.string(),
  startTime: z.number().nonnegative(),
  duration: z.number().positive(),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  rotation: z.number().default(0),
  opacity: z.number().min(0).max(1).default(1),
  visible: z.boolean().default(true),
  locked: z.boolean().default(false),
  keyframes: z.partialRecord(AnimatableProperty, z.array(KeyframeSchema)).optional(),
});

const MediaFields = { assetId: z.string(), trimStart: z.number().nonnegative().default(0) };

export const ElementSchema = z.discriminatedUnion("type", [
  ElementBase.extend({ type: z.literal("video"), ...MediaFields, volume: z.number().min(0).max(1).default(1) }),
  ElementBase.extend({ type: z.literal("image"), assetId: z.string() }),
  ElementBase.extend({ type: z.literal("text"), text: z.string(), fontSize: z.number(), color: z.string() }),
  ElementBase.extend({ type: z.literal("shape"), shape: z.enum(["rect", "ellipse", "path"]), fill: z.string() }),
  ElementBase.extend({ type: z.literal("caption"), words: z.array(z.object({ text: z.string(), start: z.number(), end: z.number() })) }),
  ElementBase.extend({ type: z.literal("icon"), icon: z.string(), color: z.string() }),
]);

export const DesignDocumentSchema = z.object({
  version: z.literal(2),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  fps: z.union([z.literal(24), z.literal(25), z.literal(30), z.literal(50), z.literal(60)]),
  duration: z.number().positive(),
  tracks: z.array(z.object({ id: z.string(), kind: z.enum(["visual", "audio"]) })),
  elements: z.array(ElementSchema),
});
```

- اسکیمای فعلی (`objects/base.ts`) فیلدهای `kind`، `start` و `duration` دارد.
- یک تابع `migrate(raw) → DesignDocument` نسخه‌دار در `core/schema` سندهای قدیمی را به نسخه‌ی ۲ می‌برد، تا طرح‌های
  ذخیره‌شده باز شوند.
- هر نوع المان تعریف خودش را در registry دارد (painter، UI ویژگی‌ها، پنل افزودن). نوع جدید به هسته دست نمی‌زند.

### ب) state با `jotai`

- **یک atom سند، با history.** منبع حقیقت تکه‌تکه نمی‌شود، چون undo، autosave و export همه یک سند کامل
  می‌خواهند.
- **چرا `atomFamily` نه:** `atomFamily` در jotai 3 از `jotai/utils` حذف شده و به پکیج جدای `jotai-family` رفته
  است. بدون حذف دستی، مقدارهایش نشت حافظه می‌سازند. علاوه بر این، undo و autosave را مجبور می‌کند سند را از N atom
  سرهم کنند.
- **ایزوله‌سازی رندر:**
  - immer مرجع المان‌های تغییرنکرده را حفظ می‌کند.
  - هر `ElementNode` و `ClipRow` با `memo` و مقایسه‌ی مرجع فقط برای المان خودش render می‌شود.
  - اگر React Profiler روی دستگاه هدف نشان داد که بس نیست، `splitAtom` یا `selectAtom` روی همان atom سند اضافه
    می‌شود و API هوک‌ها عوض نمی‌شود.
- **atomهای جدا (بدون history):**
  - `selectionAtom`
  - `zoomAtom`
  - `playheadTimeAtom`: مقدار اصلی زمان در یک ref است و نودهای Konva مستقیم در حلقه‌ی پخش به‌روز می‌شوند. این atom
    با throttle به **۱۵Hz** فقط برای عدد تایمر UI به‌روز می‌شود.
- **store برای هر طرح.** با یک `Provider` و `createStore()` مخصوص همان طرح mount می‌شود و با بستن طرح دور ریخته
  می‌شود.
- **داده‌ی سرور در atom کپی نمی‌شود.** سند در حال ویرایش state کلاینت است و نسخه‌ی سرور در React Query می‌ماند.
- **گوش‌دادن بیرون از React.** autosave و worker با `store.sub` گوش می‌دهند، نه با `useEffect`.

### ج) چرخه‌ی آپدیت سه‌مرحله‌ای و undo/redo

1. **Transient (حین تعامل، ۶۰fps):**
   - تغییرات مستقیم روی `Konva.Node` اعمال می‌شوند.
   - snap با `SpatialIndex` حساب می‌شود.
   - **نه immer، نه setState.**
2. **Commit (در `dragend`، `transformend` یا رها کردن slider):** فقط اگر مقدار نهایی با شروع فرق داشت، یک recipe
   immer روی سند اجرا می‌شود.
3. **History:**
   - `produceWithPatches` برای هر commit یک جفت patch و inverse-patch می‌سازد.
   - immer فقط مسیر تغییرکرده را کپی می‌کند (structural sharing)، پس هزینه‌اش متناسب با تغییر است، نه با اندازه‌ی سند.
   - patchها همان delta کوچکی هستند که autosave تفاضلی (`PATCH`) هم می‌فرستد.
   - add، remove، reorder و split کلیپ هم بدون کد جدا درست برمی‌گردند.
   - **ادغام gesture:** ویرایش‌های پشت‌سرهم با یک کلید (`nudge:<id>`، `slider:<prop>`) یک گام undo می‌شوند.
   - undo گام بالای پشته را می‌بندد.
   - حداکثر ۱۰۰ گام.

> چرا `DeltaCommand` سفارشی نه: نسخه‌ی `Partial<before/after>` برای هر المان نمی‌تواند add، remove و reorder را
> (که کل المان و ایندکس می‌خواهند) نشان دهد. ساختن آن یعنی بازنویسی immer patch. مشکل واقعی، یعنی immer در
> `dragmove`، با قاعده‌ی مرحله‌ی ۱ حل می‌شود.

### د) تغییر سند توسط AI

- مدل **نباید** JSON Patch خام (RFC 6902) با ایندکس آرایه بسازد.
- خروجی به یک **Semantic Action Schema** محدود است: یک discriminated union در zod که با `elementId` پایدار کار
  می‌کند (`update_style`، `insert_caption_track`، `apply_color_palette`، `add_element`، `remove_element`، …).
- یک **Action Dispatcher** همه‌ی اکشن‌های یک پاسخ را به یک recipe تبدیل می‌کند. پس کل پاسخ **یک گام history** است
  و با یک undo برمی‌گردد.
- اگر یکی از اکشن‌ها نامعتبر بود یا `elementId` ناموجود داشت، کل پاسخ رد می‌شود و سند دست نمی‌خورد.

---

## ۳. زمان، انیمیشن و صدا

### الف) ساعت پیش‌نمایش (port `Clock`)

- **طرح با صدا:** `AudioContext.currentTime` منبع زمان است، تا تصویر از صدا عقب نماند.
- **طرح بی‌صدا:** `performance.now()`. `AudioContext` بدون gesture کاربر شروع نمی‌شود و روی گوشی بی‌دلیل منبع
  صوتی را بیدار نگه می‌دارد.
- در هر فریم `requestAnimationFrame` زمان از `Clock` خوانده می‌شود و هرگز جمع زده نمی‌شود.
- `setInterval` برای زمان ممنوع است.
- اگر رندر یک فریم طول کشید، فریم رها می‌شود.

### ب) ارزیاب انیمیشن

> **تصمیم نهایی (راهنمای اجرایی، فاز ۱):** نسخه‌ی اول به‌جای keyframe عمومی، **ورود و خروج با preset** است
> (`animation: { in?, out? }`) و `poseAt(object, time)` فرمول بسته دارد، بدون جست‌وجوی keyframe. متن زیر (keyframe،
> `cubicBezier`، کش ایندکس) برای نسخه‌ی بعدی است و اسکیما بدون شکستن آن را می‌پذیرد (`animation.tracks?`).

- یک تابع خالص `evaluate(element, t) → ResolvedElement` در `core/animation` keyframeها را درون‌یابی می‌کند:
  - easingهای ثابت
  - `cubicBezier` با حل نیوتن
- قطعی است، در worker بی‌هزینه اجرا می‌شود و تست واحدش ساده است. preview و export هر دو همین را صدا می‌زنند.
- **پرفورمنس:** keyframeهای هر ویژگی مرتب‌اند. ایندکس آخرین بازه کش می‌شود، پس در پخش پیوسته هزینه O(1) است.
- **gsap:**
  - مستقیم نودهای Konva را کنترل نمی‌کند.
  - فقط برای افکت‌های پیچیده‌ای که این تابع پوشش نمی‌دهد استفاده می‌شود: یک `gsap.timeline({ paused: true })` روی
    یک `proxyState` که با `seek(t, false)` خوانده می‌شود.
  - هرگز در `packages/ui` نمی‌آید (`AGENTS.md`).

### ج) صدا

- **waveform:**
  - صدا در Media Worker دیکود می‌شود.
  - آرایه‌ی peakها (min و max در پنجره‌های نمونه) حساب و در IndexedDB کش می‌شود (چند کیلوبایت).
  - موج روی تایم‌لاین از همین آرایه کشیده می‌شود.
- **میکس export:**
  - همه‌ی ترک‌ها با `OfflineAudioContext` یک‌جا و سریع‌تر از زمان واقعی میکس می‌شوند.
  - خروجی با `AudioEncoder` (AAC یا Opus) encode می‌شود.
  - Safari پیش از ۲۶ `AudioEncoder` ندارد. آنجا ویدیو بی‌صدا ساخته می‌شود و UI این را می‌گوید (یا encoder
    نرم‌افزاری mediabunny با `registerEncoder`).

---

## ۴. پایپ‌لاین ویدیو

### الف) دیکود و بافر پیش‌خوان (WebCodecs)

- تگ `<video>` برای تایم‌لاین چندلایه و scrubbing استفاده نمی‌شود.
- دیکود در **Media Worker** با `VideoDecoder` و demux با `mediabunny` انجام می‌شود.
- در scrubbing، نزدیک‌ترین keyframe پیدا و فریم هدف دیکود می‌شود.
- **بودجه‌ی حافظه‌ی بافر، نه تعداد ثابت فریم.** یک فریم 4K در RGBA حدود ۳۳MB است، پس ۲۰ فریم 4K حدود ۶۶۰MB
  می‌شود و هیچ گوشی تحملش را ندارد.
  - **preview:** ویدیو در **اندازه‌ی proxy** نمایش داده می‌شود (حداکثر ابعاد نمایش × DPR، سقف 1080p). بافر حدود
    ۱۰ فریم جلو و ۳ فریم عقب است.
  - **export در 4K:** حداکثر ۴ فریم در صف هر decoder.
  - بودجه‌ی کل بافر بر اساس `navigator.deviceMemory` (هر جا هست) حساب می‌شود.
- هر `VideoFrame` پس از رسم یا خروج از پنجره **فوراً** `close()` می‌شود.
- **proxy رسانه:** پس از آپلود، یک نسخه‌ی کم‌حجم (720p، keyframe هر ۱ ثانیه) در پس‌زمینه ساخته و در OPFS ذخیره
  می‌شود. preview و scrubbing از proxy می‌خوانند و export از اصل.

### ب) تصویر

- در viewport، تصاویر در worker با
  `createImageBitmap(blob, { resizeWidth, resizeHeight, resizeQuality: "high" })` در اندازه‌ی نمایش دیکود می‌شوند.
- هیچ تصویری بزرگ‌تر از 2048px بدون downsample وارد Konva نمی‌شود.
- اصل تصویر فقط در export خوانده می‌شود.
- با حذف المان یا خروج، `imageBitmap.close()` و `konvaNode.clearCache()` اجباری است.
- `devicePixelRatio` همه‌ی stageها حداکثر ۲ است.

---

## ۵. ذخیره‌سازی: IndexedDB برای وضعیت، OPFS برای بایت‌های حجیم

| داده | جا | چرا |
|---|---|---|
| قطعه‌های encodeشده‌ی export + manifest | **IndexedDB** | هر قطعه حدود ۱ تا ۸MB است و یک بار نوشته می‌شود. قطعه و manifest در **یک تراکنش** نوشته می‌شوند: یا هر دو ثبت‌اند یا هیچ‌کدام. ادامه‌ی export بر همین تکیه می‌کند. |
| پیش‌نویس آفلاین سند و صف autosave | **IndexedDB** | ساخت‌یافته و کوچک. با offline-first سند معماری هم‌خوان. |
| thumbnail، peakهای صدا، metadata رسانه | **IndexedDB** | کوچک، با کلید (`uuid + revision`). |
| فایل MP4 نهایی | **OPFS** | mux استریمی می‌نویسد. IndexedDB نوشتن تکه‌تکه در یک فایل ندارد و کل فایل باید در RAM ساخته شود. |
| ویدیوی منبع و proxyها | **OPFS** | demux بازه‌های تصادفی می‌خواند. `createSyncAccessHandle` داخل worker سریع‌ترین راه است و از iOS 15.2 پشتیبانی می‌شود. |

قواعد:
- **کتابخانه:** `idb-keyval` از قبل در پروژه هست. برای ChunkStore یک store جدا با `createStore` ساخته می‌شود.
  نوشتن اتمیک با `setMany` انجام می‌شود (یک تراکنش).
- **durability:** پیش‌فرض تراکنش‌های readwrite در Chrome ۱۲۱ به بعد و در Safari و Firefox `relaxed` است.
  تراکنش اتمیک می‌ماند. در کرش ممکن است آخرین قطعه از دست برود، که فقط یعنی همان یک قطعه دوباره رندر می‌شود.
  پس `relaxed` درست است و سریع‌تر.
- **persist:** `navigator.storage.persist()` قبل از اولین export خوانده می‌شود، تا مرورگر داده را پاک نکند.
- **فضا:** `navigator.storage.estimate()` قبل از شروع خوانده می‌شود. اندازه‌ی تخمینی خروجی ضرب در ۲.۲ باید در
  فضای آزاد جا شود (قطعه‌ها + فایل نهایی).
- **پاک‌سازی:** همه‌ی داده‌ی محلی زیر namespace طرح است و طبق بخش ۱۲ پاک می‌شود.

---

## ۶. موتور رندر export

### الف) Shared Core Renderer (port `FrameRenderer`)

- ماژول خالص `core/renderer` بدون وابستگی به `window`، `document`، React یا Konva.
- ورودی‌اش `(target, document, time, frames)` است.
- این‌ها را رسم می‌کند: ترتیب لایه‌ها، ماتریس تبدیل، clip، شفافیت، تصویر، فریم ویدیو و متن.
- هر نوع المان یک painter خالص دارد. همان painter در `sceneFunc` در Konva، در worker و در thumbnail استفاده
  می‌شود.

**دو adapter، با suite تست مشترک (L):**

| adapter | کجا | چرا |
|---|---|---|
| **Canvas2D** روی `OffscreenCanvas` | همه‌ی مرورگرها، و پیش‌فرض تا 1080p | ساده، همه‌جا، متن فارسی بومی. |
| **WebGPU** | Chrome ۱۲۱ به بعد (دسکتاپ و اندروید)، Safari ۲۶ به بعد | برای 4K60 و افکت‌ها. compositing روی GPU انجام می‌شود و پیکسل به CPU نمی‌آید. |

مسیر WebGPU:
- **فریم ویدیو:** با `importExternalTexture({ source: videoFrame })` بدون کپی وارد شیدر می‌شود.
  - روی iOS 26 گزارشی از چرخش یا جابه‌جایی فریم در این مسیر هست. اگر تست مشترک روی iOS شکست خورد، آنجا
    `copyExternalImageToTexture` استفاده می‌شود.
- **متن و شکل‌ها** با Canvas2D روی یک `OffscreenCanvas` کشیده می‌شوند، به texture تبدیل و **کش** می‌شوند. متن در
  هر فریم دوباره shape نمی‌شود، فقط وقتی محتوا یا اندازه‌اش عوض شود.
- **خروجی:** `new VideoFrame(gpuCanvas, { timestamp })` مستقیم به encoder می‌رود، بدون readback به CPU.
- **انتخاب adapter:**
  - WebGPU برای خروجی بالاتر از 1080p یا وقتی افکت GPU هست، به شرطی که `navigator.gpu.requestAdapter()` موفق شود.
  - در غیر این صورت Canvas2D.

### ب) کش لایه‌های ثابت

- از روی تایم‌لاین و keyframeها، **بازه‌هایی** پیدا می‌شوند که در آن‌ها مجموعه‌ی المان‌های ثابت عوض نمی‌شود.
- در هر بازه، المان‌های ثابتِ پشت اولین المان متحرک یک بار روی یک bitmap یا texture کشیده می‌شوند. در هر فریم فقط
  همان bitmap و المان‌های متحرک رسم می‌شوند.
- برای طرح‌های Canva‌مانند که بیشترشان ثابت‌اند، این بزرگ‌ترین صرفه‌جویی export است.

### ج) افکت‌ها (WebGPU، با fallback WebGL2)

- فیلترهای CPU در Konva برای ویدیو استفاده نمی‌شوند.
- افکت‌ها شیدرند: Blur (Dual Kawase)، Color Grading، 3D LUT، Vignette و Chroma Key.
- اول WebGPU. WebGL2 فقط fallback برای مرورگری است که WebGPU ندارد.
- **هدف:** هر افکت روی فریم 1080p زیر ۲ms. روی دستگاه هدف اندازه‌گیری می‌شود.
- این بخش وقتی ساخته می‌شود که اولین افکت به محصول اضافه شود.

---

## ۷. export: سریع، روی گوشی، چانک‌چانک و قابل ادامه

### الف) محدودیت مرورگر

- با بستن تب هیچ کدی اجرا نمی‌ماند، از جمله worker. service worker هم برای رندر طولانی زنده نمی‌ماند.
- تب پس‌زمینه روی اندروید بعد از چند دقیقه freeze می‌شود و روی iOS تقریباً فوراً.
- پس **«رندر با تب بسته» در مرورگر ممکن نیست.** طراحی بر پایه‌ی این است که هیچ کاری از دست نرود و از همان قطعه
  ادامه پیدا کند.
- **رندر فقط در مرورگر کاربر انجام می‌شود.** مسیر رندر روی سرور در نقشه‌ی راه نیست.

### ب) پروفایل توانایی دستگاه و پیشنهاد خروجی

کاربر از فهرستی انتخاب می‌کند که **فقط خروجی‌های شدنی روی همان دستگاه** را دارد، هر کدام با زمان تخمینی. هیچ
گزینه‌ای بر اساس نام دستگاه یا user agent پیشنهاد نمی‌شود. همه‌چیز از اندازه‌گیری و API می‌آید.

**۱. پروفایل (`core/export/device-profile.ts`، یک بار، در worker، کش در IndexedDB):**

| سیگنال | API | کاربرد |
|---|---|---|
| encoderهای شدنی | `VideoEncoder.isConfigSupported()` برای هر ردیف جدول پایین، با `prefer-hardware` و بدون آن | آیا هر کیفیت **اصلاً** شدنی است و سخت‌افزاری است یا نه |
| روان و کم‌مصرف بودن | `navigator.mediaCapabilities.encodingInfo({ type: "record", video })`، و `"webrtc"` جایی که `"record"` پشتیبانی نشود | `powerEfficient: false` یعنی احتمالاً نرم‌افزاری است. پیش از جمع شدن آمار دستگاه، مرورگر خوش‌بینانه جواب می‌دهد، پس فقط سیگنال کمکی است |
| GPU | `navigator.gpu.requestAdapter()` و `adapter.limits.maxTextureDimension2D` | امکان مسیر WebGPU. 4K بدون texture 4096 ممکن نیست |
| حافظه | `navigator.deviceMemory` (Chrome، گرد به ۰.۲۵ تا ۸) | بودجه‌ی بافر و تعداد worker. اگر نبود، محافظه‌کارانه ۴ فرض می‌شود |
| هسته‌ها | `navigator.hardwareConcurrency` | تعداد worker |
| موبایل | `matchMedia("(pointer: coarse)")` و `navigator.userAgentData?.mobile` | پیش‌فرض محافظه‌کارانه، نه محدودیت سخت |
| فضا | `navigator.storage.estimate()` | آیا خروجی جا می‌شود |
| سرعت واقعی | **بنچمارک** (بند ۲) | تنها معیار قابل اعتماد برای زمان تخمینی |

**۲. بنچمارک:**
- **ریز-بنچمارک دستگاه (یک بار، کش‌شده):**
  - ۶۰ فریم از یک صحنه‌ی مرجع ثابت (متن، تصویر، یک ویدیو) در 1080p با بهترین encoder سخت‌افزاری رندر و encode
    می‌شود.
  - fps حاصل ذخیره می‌شود.
  - اگر `deviceMemory`، GPU یا نسخه‌ی مرورگر عوض شود، یا ۳۰ روز گذشته باشد، کش باطل می‌شود.
- **بنچمارک طرح (هر بار پیش از export):**
  - ۱ ثانیه از **سنگین‌ترین بازه‌ی خود طرح** (بیشترین المان متحرک و ویدیو هم‌زمان) در کیفیت انتخابی رندر و دور
    ریخته می‌شود.
  - این عدد زمان تخمینی را اصلاح می‌کند.
  - در پس‌زمینه، هم‌زمان با باز شدن dialog export اجرا می‌شود تا کاربر منتظر نماند.

**۳. ردیف‌ها و قاعده‌ی پیشنهاد:**

برای هر کیفیت این‌ها حساب می‌شود:
- `speed = (fps_benchmark × پیکسل 1080p ÷ پیکسل کیفیت × ضریب موازی) ÷ fps کیفیت` (برابر زمان واقعی؛ جزئیات در راهنمای اجرایی P4b-04)
- زمان تخمینی: `مدت ویدیو / speed`

| وضعیت در UI | شرط |
|---|---|
| **پیشنهادی** (پیش‌فرض) | سخت‌افزاری. `speed ≥ 0.5` (یک دقیقه ویدیو در حداکثر ۲ دقیقه). فضا کافی |
| **کند** (با زمان تخمینی) | شدنی، اما `0.1 ≤ speed < 0.5`، یا نرم‌افزاری |
| **خیلی کند** (با هشدار و زمان تخمینی) | `speed < 0.1`. کاربر می‌تواند انتخاب کند، چون export قابل ادامه است |
| **غیرفعال، با دلیل** | فضا ناکافی. دلیل و مقدار فضای لازم نشان داده می‌شود |
| **پنهان** | `isConfigSupported` رد کرد |

- پیش‌فرض بالاترین ردیف **پیشنهادی** است، اما نه بالاتر از اندازه‌ی خود طرح.
- اگر طرح هیچ ویدیو یا انیمیشن بالای ۳۰fps ندارد، ۳۰fps پیش‌فرض است. ۶۰fps فقط وقتی ارزش دارد که حرکت باشد و
  حجم فایل را بی‌دلیل دو برابر نکند.
- **حین export:** اگر سرعت واقعی ۳۰٪ کمتر از تخمین شد (thermal throttling روی گوشی رایج است)، UI پیشنهاد
  می‌دهد کیفیت پایین بیاید. قطعه‌های کامل‌شده فقط وقتی دور ریخته می‌شوند که کاربر کیفیت را عوض کند.
- **باتری:** اگر Battery Status (`navigator.getBattery`، فقط Chrome) شارژ زیر ۲۰٪ و بدون شارژر نشان داد، UI
  هشدار می‌دهد.

**۴. پیکربندی‌ها به ترتیب ترجیح.** همه با `hardwareAcceleration: "prefer-hardware"`. اگر رد شد، یک بار بدون آن
امتحان می‌شود و ردیف «نرم‌افزاری» علامت می‌خورد:

   | کیفیت | codec | پیکربندی |
   |---|---|---|
   | 4K60 | HEVC (Apple، و اندرویدی که دارد) | `hvc1.1.6.L153.B0`، 3840×2160 |
   | 4K60 | H.264 | `avc1.640034` (High@5.2)، 3840×2160 |
   | 4K60 | AV1 (هر جا hardware دارد) | `av01.0.13M.08` (سطح ۵.۱؛ سطح ۵.۰ فقط تا 4K30)، 3840×2160 |
   | 1080p60 | H.264 | `avc1.64002A` (High@4.2) |
   | fallback | VP9 در webm | — |

   بیت‌ریت پیش‌فرض برای 4K60 حدود ۴۰ تا ۵۰Mbps در H.264 و حدود ۲۵ تا ۳۰Mbps در HEVC است.
   `latencyMode: "quality"`.
   ردیف‌های کامل پیشنهاد: 4K60، 4K30، 1440p60، 1080p60، 1080p30، 720p30.

   - کیفیت‌های عمودی (9:16) و مربعی هم همین پیکسل‌ها را دارند و level codec بر اساس تعداد پیکسل و fps انتخاب
     می‌شود.
   - ابعاد همیشه زوج‌اند.
   - روی H.264، ابعاد بالاتر از 4096 پشتیبانی نمی‌شود.

**۵. ذخیره‌ی تصمیم:** کیفیت انتخاب‌شده‌ی کاربر برای همان دستگاه در IndexedDB می‌ماند و دفعه‌ی بعد پیش‌فرض است،
اگر هنوز شدنی باشد.

### ج) قطعه‌ها

- ویدیو به قطعه‌های **۲ ثانیه‌ای هم‌راستا با keyframe** تقسیم می‌شود. فریم اول هر قطعه `keyFrame: true` دارد.
- packetهای encodeشده‌ی هر قطعه (`EncodedVideoChunk` و metadata آن) جمع می‌شوند. با پایان قطعه، packetها و
  manifest به‌روزشده در **یک تراکنش IndexedDB** نوشته می‌شوند (بخش ۵).
- **snapshot سند:**
  - با شروع export، یک کپی منجمد از سند همراه job در IndexedDB ذخیره می‌شود.
  - export همیشه از این snapshot رندر می‌کند، پس کاربر می‌تواند حین export به ویرایش ادامه دهد و export خراب نمی‌شود.
  - خروجی با سندِ لحظه‌ی شروع می‌خواند. UI این را با «خروجی از نسخه‌ی ساعت …» نشان می‌دهد.
- **manifest شامل این‌هاست:**
  - `jobId` و `designId`
  - hash snapshot (`SHA-256` روی JSON نرمال‌شده با `crypto.subtle.digest`) و revision
  - پیکربندی encoder
  - `decoderConfig` (از جمله `description` که SPS و PPS را دارد)
  - فهرست قطعه‌های کامل
  - وضعیت صدا
- **ادامه:** از اولین قطعه‌ی ناقص و از روی snapshot، پس تغییر بعدی سند قطعه‌ها را باطل نمی‌کند. چرخه‌ی کامل در
  بخش ۷و آمده.
- **سازگاری قطعه‌های دو جلسه:**
  - encoder ممکن است در جلسه‌ی دیگر یا در worker موازی `description` متفاوتی (SPS/PPS) بسازد.
  - قطعه‌ها packet خام در IndexedDB‌اند (نه MP4) و MP4 نهایی یک بار از آن‌ها mux می‌شود، استاندارد با
    `fastStart: false` مگر spike چیز دیگری بگوید. هنگام ادامه
    `description` با manifest مقایسه می‌شود.
  - اگر فرق داشت، فقط با تأیید spike (بخش ۱۳، فاز ۴الف) تصمیم گرفته می‌شود که قطعه‌های قبلی دوباره رندر شوند یا
    نه.
  - **پیش از پیاده‌سازی، روی گوشی واقعی اندروید و iOS تأیید شود.**

### د) موازی‌سازی

- چون قطعه‌ها مستقل‌اند، چند worker می‌توانند هم‌زمان قطعه‌های مختلف را رندر و encode کنند.
- **تعداد worker تطبیقی است:**
  - پیش‌فرض: `min(navigator.hardwareConcurrency / 2, 3)` روی دسکتاپ و ۱ روی موبایل.
  - هر جا Compute Pressure API هست (Chrome)، با فشار `serious` یا `critical` یک worker کم می‌شود.
- تعداد session هم‌زمان encoder سخت‌افزاری روی گوشی محدود است، اغلب ۱ یا ۲. اگر `configure` دومی شکست خورد،
  همان یک worker ادامه می‌دهد.

### هـ) حلقه‌ی هر قطعه (داخل worker)

```ts
async function renderChunk(job: ExportJob, index: number, renderer: FrameRenderer, store: ChunkStore) {
  const { fps, chunkSeconds } = job;
  const first = index * chunkSeconds * fps;
  const last = Math.min(first + chunkSeconds * fps, job.totalFrames);
  const packets: EncodedPacketRecord[] = [];
  const encoder = createEncoder(job.encoderConfig, (chunk, meta) => packets.push(toRecord(chunk, meta)));
  const frameUs = 1_000_000 / fps;

  for (let frame = first; frame < last; frame++) {
    if (job.signal.aborted) throw new DOMException("cancelled", "AbortError");
    const time = frame / fps;                       // زمان از ایندکس، هرگز جمع زده نمی‌شود
    const sources = await job.media.framesAt(time); // VideoFrameها از Media Worker
    renderer.render(job.target, job.document, time, sources);
    sources.forEach((source) => source.close());

    const output = new VideoFrame(job.target, { timestamp: Math.round(frame * frameUs), duration: Math.round(frameUs) });
    if (encoder.encodeQueueSize > 4) await once(encoder, "dequeue"); // backpressure بدون busy-wait
    encoder.encode(output, { keyFrame: frame === first });
    output.close();
  }

  await encoder.flush();
  encoder.close();
  await store.put(job.id, index, packets, job.manifestWith(index)); // یک تراکنش
}
```

- **mux نهایی:** packetها به ترتیب از IndexedDB خوانده می‌شوند و با `EncodedVideoPacketSource` و
  `EncodedAudioPacketSource` در mediabunny بدون encode دوباره mux می‌شوند. خروجی با `StreamTarget` استریمی در یک
  فایل OPFS نوشته می‌شود و RAM ثابت می‌ماند.
- **دانلود:** از `File` همان OPFS با `URL.createObjectURL` انجام می‌شود، بدون خواندن در RAM.
- **پیشرفت:** با `Comlink.proxy` گزارش می‌شود. **لغو:** با `AbortSignal`.

### و) export در پس‌زمینه: چرخه‌ی عمر job و تجربه‌ی کاربر

export یک **job پس‌زمینه** است که کاربر را قفل نمی‌کند.

**۱. اجرا تا وقتی کاربر در همان پروژه است.**
- یک `ExportJobManager` در سطح همان طرح (store طرح) jobها را اجرا می‌کند.
- کاربر حین export ادیتور را آزادانه استفاده می‌کند. یک نشانگر کوچک غیرمسدودکننده در header می‌گوید «ویدیو در
  پس‌زمینه ساخته می‌شود ۴۲٪». با کلیک روی آن جزئیات، زمان تخمینی و لغو نشان داده می‌شود.
- **خروج از پروژه یا بستن تب:** worker متوقف می‌شود. قطعه‌ی نیمه‌کاره دور ریخته می‌شود و قطعه‌های کامل می‌مانند.
  هیچ کار کاملی از دست نمی‌رود.
- **برگشت به همان پروژه:** job ناتمام **خودکار و بدون سؤال** از اولین قطعه‌ی ناقص ادامه پیدا می‌کند و یک toast
  می‌گوید «ساخت ویدیو ادامه پیدا کرد».
- **پنهان شدن تب:** کار تا وقتی مرورگر اجازه بدهد ادامه دارد. روی گوشی ممکن است freeze شود و با برگشت ادامه پیدا
  می‌کند.
- **کارت طرح در فهرست طرح‌ها:** وضعیت job را نشان می‌دهد («ساخت ویدیو نیمه‌کاره، ۶۰٪») تا کاربر بداند با باز
  کردن طرح ادامه پیدا می‌کند. فقط از IndexedDB خوانده می‌شود و worker اجرا نمی‌شود.

**۲. اطلاع‌رسانی پایان.**
- اگر کاربر در صفحه است: یک toast با دکمه‌ی «دانلود».
- اگر تب پنهان است: یک Notification سیستمی.
  - اجازه‌ی آن **هنگام شروع اولین export** و با توضیح خواسته می‌شود، نه با باز شدن صفحه.
  - اگر اجازه نبود، یک نشانگر روی عنوان تب (`document.title`) گذاشته می‌شود، مثل «✓ ویدیو آماده است».
- نتیجه در بخش «خروجی‌ها»ی همان طرح هم می‌ماند، با زمان انقضا.

**۳. نگه‌داری خروجی.**
- فایل نهایی در OPFS **۲۴ ساعت** پس از ساخته شدن می‌ماند.
- UI نشان می‌دهد «تا ساعت … قابل دانلود است».
- پس از ۲۴ ساعت، پاک‌سازی (بخش ۱۲) پاکش می‌کند.
- چند export از یک طرح: هر کدام job خودش را دارد. سقف هم‌زمانی ۱ job در حال اجرا برای هر طرح است و بقیه در صف
  می‌مانند.

**۴. حفاظت‌ها.**
- **Wake Lock (`screen`)** در طول export گرفته می‌شود و با `visibilitychange` دوباره گرفته می‌شود، چون با پنهان
  شدن تب آزاد می‌شود.
- **Web Locks** (`navigator.locks.request("export:" + designId)`): اگر طرح در دو تب باز است، فقط یکی job را اجرا
  می‌کند و دیگری پیشرفت را از IndexedDB نشان می‌دهد. با بسته شدن تب اول، قفل آزاد می‌شود و تب دوم ادامه می‌دهد.
- **fallback (L):** اگر `VideoEncoder` نبود، دکمه‌ی export غیرفعال است و دلیلش («این مرورگر نمی‌تواند ویدیو
  بسازد») نشان داده می‌شود. `OffscreenCanvas` در همه‌ی مرورگرهای هدف هست.

**۵. وضعیت‌های job.**

`queued → running → paused (خروج) → running → muxing → done → expired (۲۴ساعت) → deleted`

مسیرهای دیگر:
- `failed`: با دلیل و دکمه‌ی «تلاش دوباره» که از آخرین قطعه ادامه می‌دهد.
- `cancelled`: داده‌اش فوراً پاک می‌شود.

---

## ۸. تایپوگرافی فارسی/RTL و کپشن

- **رندر بومی:**
  - همه‌ی متن‌ها و زیرنویس‌ها با `ctx.fillText()`، `FontFace` و `ctx.direction = "rtl"` کشیده می‌شوند.
  - Chromium و WebKit شکل‌دهی فارسی را با HarfBuzz داخلی انجام می‌دهند، بدون WASM.
  - worker فونت را خودش با `FontFace` لود می‌کند (`objects/text/text-font.ts`). اندازه‌گیری شد: متن فارسی در
    فریم export با ادیتور هم‌شکل است.
- **کادر کلمه در کپشن کارائوکه:**
  - عرض تک‌کلمه در فارسی به‌خاطر اتصال حروف دقیق نیست.
  - برای کلمه‌ی *k*، دو عرض از ابتدای خط اندازه گرفته و از هم کم می‌شوند:
    `measureText(line.slice(0, wordEnd)).width - measureText(line.slice(0, wordStart)).width`.
  - در خط RTL از لبه‌ی راست حساب می‌شود.
  - نتیجه برای هر خط کش می‌شود، نه برای هر فریم.
- **متن برداری:** `harfbuzzjs` فقط lazy و در worker لود می‌شود، و فقط وقتی کاربر متن را برداری می‌خواهد. مسیر با
  کلید `text + fontFamily + fontSize` کش می‌شود.
- **ویرایش روی بوم** با یک `<textarea>` موقت روی بوم انجام می‌شود.

---

## ۹. تعاملات بوم و تایم‌لاین

- **snap و index مکانی:**
  - port `SpatialIndex`، با adapter خطی فعلی.
  - اندازه‌گیری شد: جستجوی خطی برای ۲۰۰ شیء حدود ۰٫۱۹ms، برای ۱۰۰۰ حدود ۰٫۴۴ms و برای ۵۰۰۰ حدود ۲ms در هر فریم
    drag است.
  - `rbush` فقط وقتی اضافه می‌شود که پروفایل روی دستگاه هدف خلافش را نشان دهد. در آن صورت درخت فقط در `dragend`،
    `transformend` یا افزودن و حذف به‌روز می‌شود و در `dragmove` فقط `search` اجرا می‌شود.
  - هر دو adapter یک suite تست مشترک دارند.
- **ژست‌ها:**
  - zoom و pan بوم مستقیم با رویدادهای `Konva.Stage` انجام می‌شود.
  - zoom، pinch و اسکرول پنل تایم‌لاین در `hooks/use-timeline-zoom.ts` است. `@use-gesture/react` جایگزین کد
    دستی همین یک فایل می‌شود، اگر نصبش درخواست شد.
- **لایه‌ها بر اساس نرخ تغییر:**
  - ایستا (grid، خط‌کش)
  - اشیاء
  - تعاملی (transformer، playhead)
- **virtualize:** فقط ردیف‌های در دید کشیده می‌شوند.
- **کار سنگین main thread:** با `scheduler.yield()` تکه‌تکه می‌شود. در Safari، که `scheduler.yield` ندارد، با
  `setTimeout(0)` انجام می‌شود.

---

## ۱۰. ماتریس پکیج‌ها و امکانات مرورگر

### پکیج‌ها

| نیاز | پکیج | وضعیت | محدوده |
|---|---|---|---|
| رندر تعاملی بوم | `konva` + `react-konva` | موجود | فقط viewport |
| state | `jotai` | موجود | یک atom سند + atomهای UI |
| اسکیما و اکشن AI | `zod` | موجود | سند و Semantic Actions |
| history | `immer` (patches) | موجود | فقط در commit |
| RPC با worker | `comlink` | موجود | Transferable |
| مدیا و mux | `mediabunny` | موجود | demux، encode، mux، `StreamTarget` |
| IndexedDB | `idb-keyval` | موجود | ChunkStore، پیش‌نویس، کش‌ها |
| انیمیشن پیچیده | `gsap` | موجود، در studio-v2 استفاده نشده | ارزیاب خالص ما جای آن را می‌گیرد؛ gsap فقط fallback برای easingهای پیچیده |
| کش با سقف اندازه | `lru-cache` | جدید، **با اولین کش واقعی** (کش تصویر، فاز ۲ب) | امروز هیچ کش بدون سقفی نیست و کش لایه‌ی ثابت فاز ۳ دو-خانه‌ای دستی است |
| حذف پس‌زمینه | `@imgly/background-removal` | جدید، dynamic import | فقط وقتی ویژگی ساخته شد؛ worker جدا؛ روی bundle اصلی اثر ندارد |
| رنگ و پالت | `culori` | جدید، tree-shaken | OKLCH، کنتراست، Brand Kit |
| ژست DOM تایم‌لاین | `@use-gesture/react` | جدید، **بعد از فاز ۱** | فقط pinch، wheel و drag روی DOM در `use-timeline-zoom`؛ کشیدن clip روی Konva می‌ماند |
| index مکانی | `rbush` | جدید، فقط با اندازه‌گیری | snap و انتخاب گروهی |
| متن برداری | `harfbuzzjs` | جدید، lazy | فقط text-to-path در worker |
| هندسه | `polygon-clipping` | جدید، اختیاری | union و intersect مسیرها |
| AI سمت کلاینت | `onnxruntime-web` | جدید، dynamic | worker جدا، WebGPU، fallback به API |

**ممنوع:**
- `fabric` و `pixi.js`: هم‌پوشانی با Konva.
- `ffmpeg.wasm`: حجم و حافظه. WebCodecs کافی است.
- `yjs`: پیچیدگی در این فاز.
- `jotai-family` و `atomFamily`: بخش ۲ب.

نصب هر پکیج جدید فقط در فاز خودش و با درخواست صریح انجام می‌شود (`AGENTS.md`).

### قاعده‌ی «نساز، بخر»
- هر چیزی که مرورگر یا یکی از پکیج‌های بالا از قبل می‌دهد دست‌نویس نمی‌شود: mux، IndexedDB، worker RPC، LRU، قفل بین تب‌ها،
  اعلان، Wake Lock.
- فقط منطق مخصوص پرپیکس نوشته می‌شود: `StorageJanitor`، `ExportJobManager`، `resourceLedger`، ارزیاب انیمیشن، Actionها.
- پکیج جدید فقط وقتی اضافه می‌شود که حداقل صد خط کد دست‌نویس را حذف کند یا یک باگ پیچیده را (مثل pinch) از ما بگیرد.
  حجم bundle را قبل و بعد بسنج.

### کد و وابستگی که حذف یا جایگزین می‌شود
| چه | با چه | فاز |
|---|---|---|
| `hooks/use-playhead.ts` (ساعت rAF) | port `Clock` (بخش ۳الف) | ۴ج |
| `hooks/use-bitmap-cache.ts`: فیلدهای `start`، `duration`، `opacity`، `animation` از کلید ظاهر بیرون می‌روند | همان هوک (کش Konva است، نه Map؛ `lru-cache` ربطی ندارد) | ۱ |
| `model/design-command.ts` (`DesignCommand`) | Semantic Actions و dispatcher (بخش ۲د) | ۱ |
| بخش‌هایی از `hooks/use-timeline-zoom.ts` | `@use-gesture/react`، فقط اگر تست‌های e2e زوم و pinch بدون تغییر پاس شوند | بعد از ۱ |
| `workers/export-video.ts` با `BufferTarget` در RAM | قطعه‌ها، `StreamTarget` و OPFS (بخش ۷ج) | ۴ب |
| سقف ثابت 1920 و ۳۰fps در export | `fps` از سند و پروفایل دستگاه (بخش ۷ب) | ۴ب |
| هر `Map` یا کش بدون سقف در studio-v2 | `lru-cache` یا مالک مشخص (بخش ۱۲ت) | ۲ |
| `gsap`، `@gsap/react`، `motion` در studio-v2 | استفاده نشده‌اند؛ از studio-v2 import نمی‌شوند (در بقیه‌ی app می‌مانند) | — |
| نسخه‌ی دوم هر منطق تکراری بین ادیتور و worker | `core/renderer` مشترک (بخش ۶الف) | ۳ |

هر حذف با همان تست‌های Playwright و واحد قبلی راستی‌آزمایی می‌شود.

**معیار ساده‌شدن (۲ دسامبر ۲۰۲۶، بدون تست‌ها):** `components/` ۳۰۸۷ خط، `objects/` ۱۱۱۰، `hooks/` ۹۷۵، `model/` ۹۳۰،
`workers/` ۲۱۰. در پایان هر فاز این اعداد دوباره شمرده و در این جدول ثبت می‌شوند. فاز ۱ نباید `components/` را بزرگ‌تر کند.

**آنچه از قبل داریم و پکیج تازه نمی‌خواهد:** mux و رمزگذاری با `mediabunny`، ذخیره‌ی chunk با `idb-keyval` و `setMany`،
worker با `comlink`، undo با `immer` patch، schema با `zod`. فازهای ۱ تا ۴ب به **هیچ پکیج تازه‌ای** نیاز ندارند.

### امکانات مرورگر (۲۰۲۳ به بعد) که استفاده می‌شوند

| امکان | کاربرد | پشتیبانی و fallback |
|---|---|---|
| WebCodecs (`VideoEncoder`، `VideoDecoder`) | encode و decode سخت‌افزاری | Chrome، Safari ۱۶.۴ به بعد. Firefox دسکتاپ. بدون آن export پیشنهاد نمی‌شود |
| `AudioEncoder` | صدای export | Safari فقط از ۲۶. قبل از آن بی‌صدا یا encoder نرم‌افزاری |
| WebGPU و `importExternalTexture(VideoFrame)` | compositing 4K60 و افکت‌ها، بدون کپی | Chrome ۱۱۳ دسکتاپ و ۱۲۱ اندروید، Safari ۲۶. fallback: Canvas2D |
| `OffscreenCanvas` در worker | رندر export بیرون از main thread | همه‌ی مرورگرهای هدف |
| `VideoFrame` از canvas | فریم بدون readback به encoder | همه‌ی مرورگرهای هدف |
| OPFS `createSyncAccessHandle` | فایل حجیم در worker | Chrome، Safari و iOS ۱۵.۲ به بعد |
| IndexedDB relaxed durability | نوشتن سریع قطعه‌ها | پیش‌فرض Chrome ۱۲۱ به بعد، Safari و Firefox |
| Storage `persist()` و `estimate()` | پاک نشدن داده، چک فضا | همه |
| Screen Wake Lock | خاموش نشدن صفحه در export | Chrome، Safari ۱۶.۴ به بعد |
| Web Locks | export تک‌تب | همه |
| Compute Pressure | تطبیق تعداد worker | فقط Chrome. بدون آن تعداد ثابت |
| Media Capabilities `encodingInfo` | سیگنال سخت‌افزاری و روان بودن encoder | Chrome و Safari. فقط کمکی، چون پیش از آمار خوش‌بین است |
| `navigator.deviceMemory` و `hardwareConcurrency` | پروفایل دستگاه | `deviceMemory` فقط Chrome. fallback: ۴ |
| Battery Status | هشدار شارژ کم | فقط Chrome. بدون آن هشدار داده نمی‌شود |
| `scheduler.yield()` | تکه‌تکه کردن کار main thread | Chrome. fallback: `setTimeout(0)` |
| `crypto.subtle.digest` | hash سند برای ادامه‌ی export | همه |

---

## ۱۱. قواعد اجرایی (guardrails)

1. **بدون کار متناسب با n در حلقه‌های ۶۰ فریم.**
   - داخل `dragmove`، `transform` و حلقه‌ی پخش ممنوع است: کار O(n) روی همه‌ی المان‌ها، immer، setState و دسترسی
     به DOM که layout می‌سازد.
   - آبجکت‌های کوچک و کوتاه‌عمر مجازند. اگر پروفایل GC را نشان داد، با متغیر از پیش تخصیص‌یافته جایگزین می‌شوند.
2. **چرخه‌ی عمر منابع GPU اجباری است.** هر `VideoFrame`، `ImageBitmap`، `GPUTexture` و encoder یا decoder مسیر
   مشخص `close()` یا `destroy()` دارد، از جمله در مسیر خطا و لغو (`try/finally`).
3. **بدون re-render بوم حین پخش.** زمان مستقیم روی نودهای Konva اعمال می‌شود.
4. **سقف بافت.** بدون downsample، چیزی بزرگ‌تر از 2048px وارد Konva نمی‌شود. بافر ویدیو بودجه‌ی حافظه دارد (بخش
   ۴الف).
5. **ایزوله بودن هسته.**
   - `core/renderer`، `core/schema` و `core/animation` حق import این‌ها را ندارند: `react`، `konva`، Jotai، ترجمه،
     `objects/registry`، `window` و `document`.
   - bundle worker نباید react یا paraglide داشته باشد.
6. **هر قطعه‌ی export اتمیک ذخیره می‌شود** و کار هیچ قطعه‌ی کامل‌شده‌ای دوباره انجام نمی‌شود، مگر اینکه سند یا
   پیکربندی عوض شده باشد.
7. **هیچ داده‌ی محلی بی‌مالک.**
   - هر نوشتن در IndexedDB یا OPFS از `LocalStore` و زیر namespace یک طرح انجام می‌شود.
   - هر نوع داده‌ی جدید باید یک قاعده‌ی پاک‌سازی در جدول بخش ۱۲ب داشته باشد، وگرنه merge نمی‌شود.
   - هر منبع زمان اجرا یک مالک در جدول بخش ۱۲ت دارد.
8. **هر امکان جدید مرورگر با feature detection و fallback** وارد می‌شود. هرگز با تشخیص user agent.
9. **قواعد عمومی پروژه:**
   - بدون `any`.
   - بدون ternary تودرتو.
   - کامپوننت و هوک متمرکز و ترجیحاً زیر ۱۰۰ خط منطقی.
   - رنگ UI از token. رنگ‌های canvas در `model/timeline-style.ts` و painterها.

---

## ۱۲. حافظه: نشت در زمان اجرا و داده‌ی یتیم

پروژه‌ها روی سرور پس از تعداد روز مشخصی پاک می‌شوند. پس داده‌ی محلی (IndexedDB و OPFS) نباید بیشتر از خود پروژه
زنده بماند. هیچ بایتی نباید بماند که به هیچ طرح زنده‌ای وصل نیست.

> **تصمیم (فاز ۲، ۳ دسامبر ۲۰۲۶):** پیش‌نویس طرح منقضی هم پاک می‌شود، حتی اگر هنوز به سرور نرسیده باشد. طرح
> منقضی روی سرور وجود ندارد و کاربر نمی‌تواند بازش کند. پیاده‌سازی: `storage/sweep-plan.ts`، قاعده‌ی ۱.

### الف) هر داده‌ی محلی یک مالک دارد

- **کلید IndexedDB:** `design/<designId>/<kind>/<id>`.
- **مسیر OPFS:** `designs/<designId>/<kind>/<file>`.
- `kind` یکی از این‌هاست: `export-job`، `export-chunk`، `export-output`، `snapshot`، `draft`، `thumbnail`،
  `waveform`، `proxy`، `asset`.
- **داده‌ی بی‌مالک ممنوع است.** هیچ کدی بیرون از این namespace نمی‌نویسد. این قاعده در `LocalStore` اجبار
  می‌شود: تنها لایه‌ای که IndexedDB و OPFS را لمس می‌کند.
- **index مالکیت:** یک رکورد `design/<designId>/meta` این‌ها را نگه می‌دارد:
  - `lastOpenedAt`
  - `serverExpiresAt`، اگر backend بدهد
  - اندازه‌ی تقریبی داده
  - فهرست kindها

  پس پاک‌سازی بدون پیمایش همه‌ی کلیدها انجام می‌شود.
- **asset مشترک بین طرح‌ها** (مثلاً یک ویدیوی منبع در دو طرح): با hash محتوا (`assets/<sha256>`) ذخیره می‌شود،
  با فهرست مرجع‌ها (`refs: designId[]`). با حذف آخرین مرجع پاک می‌شود.

### ب) قواعد پاک‌سازی (`StorageJanitor`)

| داده | کی پاک می‌شود |
|---|---|
| `export-output` (MP4 نهایی) | ۲۴ ساعت پس از ساخته شدن |
| `export-chunk` | بلافاصله پس از mux موفق |
| job ناتمام و چانک‌ها و snapshot آن | با لغو فوراً. اگر رها شد، پس از **۷ روز** بی‌استفاده |
| همه‌ی داده‌ی یک طرح | ۱. طرح در فهرست طرح‌های سرور نیست (پاک‌شده یا منقضی). ۲. `expire_at` طرح (از API) گذشته است |
| `thumbnail` و `waveform` از revision قدیمی | وقتی revision جدیدتری از همان طرح ذخیره شد |
| `proxy` و کش‌ها | LRU، وقتی فشار فضا هست (بند پ) |
| asset بی‌مرجع | mark-and-sweep: assetهایی که هیچ `design/*/meta` به آن‌ها ارجاع نمی‌دهد |
| رکورد ناقص (نوشتن نیمه‌کاره، فایل OPFS بدون رکورد یا برعکس) | در هر sweep |

- **مدت نگه‌داری طرح روی سرور** در کد فرانت ثابت نوشته نمی‌شود. API روی هر طرح و هر آیتم فهرست `expire_at`
  می‌دهد (۷ روز بعد از ساخت، با ذخیره عوض نمی‌شود، مثل پروژه‌های studio). سرور طرح منقضی را دیگر نشان نمی‌دهد و
  هر ساعت پاکش می‌کند. Janitor همین `expire_at` را کنار داده‌ی محلی طرح ذخیره می‌کند تا بدون شبکه هم بداند کی پاک کند.
- طرحی که هنوز روی سرور است اما مدتی باز نشده، فقط کش‌هایش (proxy، thumbnail) را از دست می‌دهد. پیش‌نویس آفلاینی
  که به سرور نرسیده **تا وقتی طرح روی سرور زنده است** خودکار پاک نمی‌شود. اول باید sync شود، یا کاربر صریحاً دورش
  بیندازد. اگر خود طرح منقضی یا حذف شد، کاربر دیگر نمی‌تواند بازش کند و نگه‌داشتن پیش‌نویس یتیم است، پس با طرح پاک
  می‌شود (تصمیم باز D1 در راهنمای اجرایی).

### پ) کی sweep اجرا می‌شود

- **شروع اپ:** در `requestIdleCallback`، و در Safari که آن را ندارد با `setTimeout`. داخل یک Web Lock
  (`storage-janitor`) اجرا می‌شود تا دو تب هم‌زمان sweep نکنند. سقف ۵۰ms در هر تکه است و با `scheduler.yield()`
  تکه‌تکه می‌شود.
- **بعد از گرفتن فهرست طرح‌ها از سرور:** طرح‌های غایب در فهرست پاک می‌شوند. یک فهرست ناقص (صفحه‌بندی، خطای شبکه)
  هرگز مبنای حذف نیست. فقط پاسخ کامل و موفق.
- **با حذف طرح توسط کاربر:** همه‌ی داده‌ی آن طرح فوراً پاک می‌شود.
- **فشار فضا:** اگر `storage.estimate()` بیش از ۸۰٪ quota نشان داد، به این ترتیب پاک می‌شود:
  1. proxy
  2. thumbnail
  3. waveform
  4. خروجی‌های دانلودشده

  هرگز این‌ها پاک نمی‌شوند: job در حال اجرا، پیش‌نویس sync‌نشده، خروجی دانلودنشده‌ی زیر ۲۴ ساعت.
- **خروج کاربر از حساب:** همه‌ی داده‌ی محلی آن حساب پاک می‌شود، با الگوی `cleanup-offline-support.ts` موجود.
- **ایمنی:** sweep اول فهرست حذف را می‌سازد و بعد حذف می‌کند. هر حذف idempotent است. خطای یک مورد بقیه را
  متوقف نمی‌کند.

### ت) نشت حافظه در زمان اجرا

هر منبعی که ساخته می‌شود یک مالک و یک مسیر آزادسازی دارد. مالک‌ها و چیزی که با بسته شدنشان آزاد می‌شود:

| مالک | با بسته شدنش آزاد می‌شود |
|---|---|
| **طرح** (mount تا unmount ادیتور) | store Jotai، workerها (`terminate`)، proxyهای comlink (`releaseProxy`)، `ImageBitmap`ها، textureها، `GPUDevice` (`destroy`)، stageهای Konva (`destroy`)، `AudioContext` (`close`)، اشتراک‌های `store.sub` |
| **job export** | encoder و decoderها (`close`)، `VideoFrame`ها، قفل‌ها (Wake Lock، Web Lock)، handleهای OPFS (`close`) |
| **فریم** | هر `VideoFrame` و `ImageBitmap` موقت، در `finally` |

قواعد:
- **listenerها** با یک `AbortController` برای هر مالک ثبت می‌شوند (`addEventListener(…, { signal })`). یک
  `abort()` همه را برمی‌دارد.
- **`URL.createObjectURL`** فقط از طریق یک helper ساخته می‌شود که revoke را به مالک می‌سپارد. در دانلود، revoke
  پس از کلیک انجام می‌شود (الگوی فعلی `use-video-export.ts`).
- **کش‌های درون‌حافظه** (texture متن، path برداری، bitmap لایه‌ی ثابت) سقف اندازه دارند (LRU بر اساس بایت) و با
  بسته شدن طرح خالی می‌شوند. `Map` بی‌سقف ممنوع است.
- **closure و ref:** handlerهای Konva و کنترلرهای پایدار نباید سند کامل یا `VideoFrame` را نگه دارند. فقط
  `latest` ref که با unmount رها می‌شود.
- **حالت توسعه:** یک شمارنده (`resourceLedger`) برای `VideoFrame`، `ImageBitmap`، worker، object URL و
  `GPUTexture` باز. با بسته شدن طرح، اگر چیزی صفر نشد هشدار console می‌دهد.

### ث) تست

- **واحد (`StorageJanitor` روی IndexedDB و OPFS جعلی):**
  - انقضای ۲۴ ساعته
  - طرح غایب از فهرست
  - فهرست ناقص که نباید چیزی را پاک کند
  - asset مشترک
  - رکورد ناقص
  - پیش‌نویس sync‌نشده که نباید پاک شود
- **Playwright:**
  - ادیتور ۱۰ بار باز و بسته می‌شود.
  - `resourceLedger` باید صفر باشد.
  - تعداد workerها (از CDP) باید به حالت اول برگردد.
  - heap (`performance.memory` یا CDP `HeapProfiler`) نباید بیش از ۱۰٪ رشد کند.
- **Playwright پاک‌سازی:** طرحی که از پاسخ mock فهرست حذف شد، پس از sweep هیچ کلید و فایلی ندارد.

---

## ۱۳. نقشه‌ی راه

هر فاز جداگانه merge می‌شود و رفتار قبلی را نمی‌شکند. تست‌های Playwright (`_tests/studio-v2-designs.spec.ts`) شبکه‌ی
ایمنی هر فاز هستند.

| فاز | محتوا | پذیرش |
|---|---|---|
| ۱. هسته‌ی داده | `fps` و `migrate` روی `schema_version`، فیلد `opacity` و `animation` (ورود/خروج با preset) روی هر شیء، ارزیاب خالص `poseAt`، فرمان `animate` روی `DesignCommand` موجود، پنل انیمیشن. (جزئیات و تصمیم‌ها: راهنمای اجرایی، فاز ۱.) | تست واحد اسکیما، migrate، `poseAt` و فرمان‌ها. طرح‌های قدیمی باز می‌شوند. ویرایش یک المان فقط همان node و ردیف را render می‌کند (Profiler). |
| ۲. ذخیره‌سازی و asset | `LocalStore` با namespace طرح، `StorageJanitor` و `resourceLedger` (بخش ۱۲). `ChunkStore` روی IndexedDB. لایه‌ی OPFS برای رسانه و خروجی. `AssetWorker` برای دیکود تصویر، hash، thumbnail و proxy ویدیو. | دیکود تصویر 4K بدون long task بالای ۵۰ms. هر `ImageBitmap` بسته می‌شود. تست‌های بخش ۱۲ث پاس. |
| ۳. رندرر مشترک | انتقال painterها به `core/renderer` با adapter Canvas2D. کش لایه‌های ثابت. | فریم ادیتور و فریم worker با تلرانس یکسان (suite مشترک). |
| ۴الف. spike روی گوشی | روی گوشی واقعی اندروید و iOS: `isConfigSupported` برای 4K60، سرعت encode، ثبات `description` بین دو جلسه و بین دو worker. | گزارش با عدد. تصمیم fragmented MP4 و تعداد worker بر پایه‌ی آن. |
| ۴ب. export پس‌زمینه و قابل ادامه | `ExportJobManager`، snapshot سند، ادامه‌ی خودکار با برگشت به پروژه، اعلان پایان، نگه‌داری ۲۴ ساعته (بخش ۷و). پروفایل دستگاه و فهرست خروجی‌های شدنی با زمان تخمینی (بخش ۷ب). قطعه‌ها، manifest، ادامه، mux نهایی به OPFS، صدا با `OfflineAudioContext` و `AudioEncoder`، Wake Lock، Web Locks، بنچمارک پیش از شروع. | بستن تب در نیمه و برگشت از قطعه‌ی ناقص ادامه می‌دهد (Playwright با reload). RAM در export طولانی ثابت. export بدون long task بالای ۵۰ms روی main thread. |
| ۴ج. WebGPU و موازی | adapter WebGPU با `importExternalTexture`. workerهای موازی. پیش‌نمایش ویدیو با Media Worker، proxy و `Clock`. | 4K60 روی دسکتاپ هدف حداقل با سرعت ۱ برابر زمان واقعی. suite مشترک بین دو adapter پاس. |
| ۵. تعاملات و AI | بررسی `@use-gesture/react` برای zoom و pinch (فقط اگر کد کم شود). `@imgly/background-removal` با dynamic import اگر ویژگی ساخته شد. کادر کلمه‌ی کپشن فارسی. اتصال `DesignAssistant` به backend و UI پرامپت. `rbush` فقط اگر پروفایل لازم دانست. | drag با ۵۰۰ شیء در ۶۰fps روی پروفایل موبایل. تست Playwright با پاسخ mock شده‌ی AI. |
| ۶. افکت‌ها | شیدرهای WebGPU و fallback WebGL2، وقتی اولین افکت به محصول اضافه شد. | هر افکت روی 1080p زیر ۲ms روی دستگاه هدف. |

**بودجه‌ی پرفورمنس:**
- پخش ۶۰fps با ۲۰۰ شیء روی گوشی میان‌رده.
- هیچ long task بالای ۵۰ms هنگام پخش، drag، zoom یا export.

---

## ۱۴. وضعیت کد فعلی نسبت به این سند

| موضوع | وضعیت فعلی | فاصله |
|---|---|---|
| history | `shared/lib/history/` با immer patch و `atomWithHistory` (`hooks/use-design-document.ts`). منطبق با بخش ۲ج | — |
| اسکیما | `objects/base.ts` (`kind`، `start`، `duration`). نوع‌های `icon` و `text` | فاز ۱ |
| AI | `model/design-command.ts`: `DesignCommand` با zod و `commandsRecipe` (یک گام history) | فاز ۱: تبدیل به Semantic Actions. فاز ۵: backend و UI |
| export | `workers/export-video.ts`: `paintDocument` روی `OffscreenCanvas` و mediabunny به `BufferTarget` (در RAM)، ۳۰fps، سقف 1920. تست Playwright پاس است: mp4/h264، بدون long task | فاز ۴: قطعه‌ها، ادامه، OPFS، fps از سند، 4K |
| painter مشترک | `objects/painters.ts` و `model/paint-document.ts` بدون React | فاز ۳: `core/renderer` |
| تایم‌لاین | ریفکتورشده: `timeline-tracks.tsx` و هوک‌های `use-timeline-zoom`، `use-timeline-drags`، `use-playhead-nodes`، `use-row-window` | — |
| ساعت پخش | `hooks/use-playhead.ts` بر پایه‌ی rAF | فاز ۴ج: port `Clock` |
| حذف و جایگزینی | جدول بخش ۱۰ | هر فاز بخشی را انجام می‌دهد؛ `gsap` در studio-v2 استفاده نشده |
| snap | `model/snapping.ts` خطی | فقط با اندازه‌گیری |
| متن | `objects/text/`: شکست خط، فونت در worker، ویرایش در پنل | ویرایش درجا، کادر کلمه |
| منتظر backend | thumbnail کارت‌ها، endpoint دستیار AI. (`PATCH` با `revision` و `expire_at` حالا در API هستند) | هماهنگی با `perpix-core-api` |

---

## ۱۵. تست

- **هسته (اسکیما، migrate، ارزیاب انیمیشن، dispatcher، snap):** تست واحد با `vp test` در
  `apps/app/__tests__/studio-v2-*.spec.ts`.
- **adapterهای یک port:** suite مشترک قرارداد:
  - Canvas2D و WebGPU
  - index خطی و `rbush`
  - ساعت `performance` و `AudioContext`
- **رفتار:** Playwright در `features/studio-v2/_tests/`، با انتخاب بر اساس role، متن یا `data-*`.
- **پرفورمنس:** Playwright با `PerformanceObserver` برای long task، روی viewport موبایل (نمونه: تست export).
- **ادامه‌ی export:** Playwright که در نیمه‌ی export صفحه را reload می‌کند و بررسی می‌کند قطعه‌های کامل دوباره
  رندر نمی‌شوند.
- **دستگاه واقعی:** فاز ۴الف و پذیرش 4K60 فقط روی گوشی واقعی معتبر است، نه روی شبیه‌ساز.
