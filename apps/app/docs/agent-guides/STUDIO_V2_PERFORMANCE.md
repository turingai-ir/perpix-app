# Studio v2 – معماری و برنامه‌ی پرفورمنس

Studio v2 یک ادیتور طراحی و ویدیو شبیه Canva است که بر پایه‌ی هوش مصنوعی کار می‌کند. این سند می‌گوید
هسته‌ی آن چطور ساخته می‌شود تا **سریع**، **قابل تست** و **قابل استفاده‌ی دوباره** باشد. پیش از هر تغییری در
`src/features/studio-v2` این سند و بخش‌های مربوط در `FRONTEND_ARCHITECTURE_FULL.md` را بخوان.

> **هدف یکتا: پرفورمنس اجرا.** SEO اهمیتی ندارد. دسترسی‌پذیری با کیبورد و screen reader و RTL حفظ می‌شود،
> چون هزینه‌ی پرفورمنسی ندارد.

---

## ۱. اصول

1. **محتوا روی canvas، کنترل در DOM.** هر چیزی که روی طرح قرار می‌گیرد و هر لیستی که با بزرگ شدن طرح بزرگ
   می‌شود (ردیف‌ها و clipهای تایم‌لاین، خط‌کش، گرید آیکون و قالب، thumbnail) روی canvas کشیده می‌شود. دکمه،
   فرم، منو، dialog و ورودی متن DOM می‌مانند (`@perpix/ui`)، چون IME فارسی، RTL، focus و screen reader را
   رایگان می‌دهند. هر ویجت canvas یک لیست DOM پنهان برای کیبورد دارد (نمونه: `ClipList` در
   `timeline-tracks.tsx`). ویرایش متن روی بوم با یک `<textarea>` موقتِ روی بوم انجام می‌شود.
2. **هیچ render در React برای هر فریم.** زمان، drag و zoom مستقیم nodeهای Konva را جابه‌جا می‌کنند. React
   فقط نتیجه را می‌شنود (`Playhead`، drag در `ClipRow`، `GestureReadout`). کار هر فریم یا O(1) است یا تا
   وقتی چیزی عوض نشده انجام نمی‌شود (`bandAt` در `model/timeline.ts`).
3. **main thread فقط ورودی و نقاشی.** decode، encode، export، پردازش تصویر، پس‌پردازش خروجی AI و hash در
   worker اجرا می‌شوند.
4. **سند با patch عوض می‌شود.** هر ویرایش یک recipe در `immer` است. patchهایش undo/redo، autosave تفاضلی و
   در آینده همکاری هم‌زمان را می‌سازند.
5. **اشتراک ریزدانه.** هر کامپوننت فقط به برشی از state گوش می‌دهد که نشان می‌دهد. تغییر یک شیء فقط node
   و ردیف همان شیء را render می‌کند.
6. **هسته مستقل از فریم‌ورک.** منطق در TypeScript خالص است. React، Jotai، Konva، comlink و HTTP فقط
   adapter هستند (بخش ۳).

---

## ۲. SOLID در این ادیتور

| اصل | معنی در اینجا | نمونه |
|---|---|---|
| **S** – تک‌مسئولیتی | هر ماژول یک دلیل برای تغییر دارد. history از ذخیره‌سازی خبر ندارد و autosave از undo. | `history-core` فقط patch نگه می‌دارد. `autosave` فقط به تغییرات گوش می‌دهد و می‌فرستد. |
| **O** – باز/بسته | نوع جدید شیء، موتور جدید export یا index مکانی جدید **بدون تغییر هسته** اضافه می‌شود. | registry تعریف اشیاء (`objects/registry.ts`). adapterهای جایگزین برای هر port. |
| **L** – جایگزینی لیسکوف | هر adapter یک port قرارداد آن را کامل رعایت می‌کند و جای دیگری می‌نشیند. | `LinearSpatialIndex` و `RbushSpatialIndex` نتیجه‌ی یکسان می‌دهند، فقط سرعتشان فرق دارد. یک suite تست مشترک هر دو را آزمایش می‌کند (بخش ۸). |
| **I** – تفکیک واسط | portها کوچک‌اند. مصرف‌کننده فقط آنچه لازم دارد را می‌گیرد. | `HistoryReader` (present، canUndo) جدا از `HistoryWriter` (apply، undo، redo). کامپوننت نمایشی writer نمی‌گیرد. |
| **D** – وارونگی وابستگی | هسته به port (interface) وابسته است، نه به کتابخانه. adapter در لبه‌ی برنامه وصل می‌شود. | autosave به `DocumentRepository` وابسته است، نه به `saveDesign` یا `fetch`. |

قاعده‌ی سه (`AGENTS.md`) همچنان برقرار است: port فقط وقتی ساخته می‌شود که **دو پیاده‌سازی واقعی** دارد
یا مرز تست/worker/کتابخانه است. interface برای یک پیاده‌سازی تنها ساخته نمی‌شود.

---

## ۳. معماری: هسته، port و adapter

```
                ┌──────────────── React / Konva (components) ────────────────┐
                │  DesignCanvas  TimelineTracks  Panels   (فقط نمایش)        │
                └───────────────▲───────────────────────────┬────────────────┘
                                │ hooks (اتصال)              │ intents
                ┌───────────────┴───────────────────────────▼────────────────┐
                │ Adapters: Jotai store · Konva renderer · comlink worker ·   │
                │           HTTP repository · rbush · harfbuzz · AI client    │
                └───────────────▲───────────────────────────┬────────────────┘
                                │ implements ports           │
                ┌───────────────┴───────────────────────────▼────────────────┐
                │ Core (TS خالص): history · document recipes · timeline ·    │
                │   snapping · geometry · paint(ctx) · command schema        │
                └────────────────────────────────────────────────────────────┘
```

هسته هیچ import از `react`، `jotai`، `konva`، `window` یا شبکه ندارد و در Node و worker اجرا و تست می‌شود.

### ۳.۱ portها

| Port | قرارداد | adapterها |
|---|---|---|
| `HistoryStore<T>` | `present`، `apply(recipe, key?)`، `undo()`، `redo()`، `subscribe(listener)` | هسته‌ی خالص با immer. adapter Jotai (بخش ۴) |
| `DocumentRepository` | `save({ document \| patches, revision }) → revision` | HTTP فعلی (`services/designs.ts`). بعداً HTTP تفاضلی و IndexedDB آفلاین |
| `SpatialIndex` | `load(boxes)`، `update(id, box)`، `remove(id)`، `search(box)`، `nearest(lines, threshold)` | Linear (فعلی، کمتر از ۲۰۰ شیء). `rbush` |
| `TextMeasurer` | `measure(text, font) → { width, ascent, descent, glyphs? }` | `CanvasRenderingContext2D.measureText`. `harfbuzzjs` (فارسی دقیق) |
| `FrameRenderer` | `render(document, time, size) → ImageBitmap` | Konva روی main thread (fallback). `OffscreenCanvas` در worker |
| `VideoEncoder` | `encode(frames, options) → Blob` | `mediabunny` در worker |
| `DesignAssistant` | `propose(prompt, document) → DesignCommand[]` | API هوش مصنوعی backend |

### ۳.۲ یک تابع نقاشی برای همه‌ی بسترها

هر نوع شیء در تعریفش (`objects/<kind>`) یک تابع خالص `paint(ctx, object)` دارد که روی هر
`CanvasRenderingContext2D` یا `OffscreenCanvasRenderingContext2D` می‌کشد. `sceneFunc` در Konva، renderer
داخل worker و thumbnail همه همین تابع را صدا می‌زنند. پس طرح در ادیتور، export و پیش‌نمایش **یکسان** است و
کد نقاشی فقط یک جا نوشته می‌شود (O و DRY).

---

## ۴. state: Jotai + immer

`jotai-immer` و `immer@10` از قبل در پروژه هستند. history به‌شکل یک **adapter Jotai** روی هسته‌ی خالص
ساخته می‌شود:

```ts
// shared/lib/history/history-core.ts     ← خالص: createHistory, edit, undo, redo (produceWithPatches)
// shared/lib/history/atom-with-history.ts ← adapter Jotai
export function atomWithHistory<T>(initial: T, options?: { limit?: number }) {
  const historyAtom = atom(createHistory(initial));
  return {
    presentAtom: atom((get) => get(historyAtom).present),            // فقط‌خواندنی (I)
    canUndoAtom: atom((get) => get(historyAtom).past.length > 0),
    canRedoAtom: atom((get) => get(historyAtom).future.length > 0),
    applyAtom: atom(null, (get, set, recipe: Recipe<T>, key?: string) =>
      set(historyAtom, edit(get(historyAtom), recipe, key))),
    undoAtom: atom(null, (get, set) => set(historyAtom, undo(get(historyAtom)))),
    redoAtom: atom(null, (get, set) => set(historyAtom, redo(get(historyAtom)))),
  };
}
```

قواعد:

- **store برای هر طرح.** ادیتور با یک `Provider` و `createStore()` مخصوص همان طرح mount می‌شود. با بستن
  طرح، store دور ریخته می‌شود. state از یک طرح به طرح دیگر نشت نمی‌کند و دو ادیتور هم‌زمان (مثلاً مقایسه)
  ممکن است. این state بین کامپوننت‌های دور از هم مشترک است، پس طبق `FRONTEND_ARCHITECTURE_FULL.md` جای Jotai
  است. داده‌ی سرور در atom کپی نمی‌شود: سند **در حال ویرایش** state کلاینت است و نسخه‌ی سرور در React Query
  می‌ماند.
- **اشتراک ریزدانه.** `objectsAtom` با `splitAtom` به atom هر شیء شکسته می‌شود و هر `ObjectNode` و `ClipRow`
  فقط atom خودش را می‌خواند. ویرایش یک شیء دیگر آن را render نمی‌کند. شیء انتخاب‌شده با `selectAtom` و
  مقایسه‌ی مرجع خوانده می‌شود.
- **اشتراک بیرون از React.** autosave و worker مستقیم با `store.sub(presentAtom, …)` گوش می‌دهند (برای autosave تفاضلی بعداً patchها هم از history بیرون داده می‌شوند)، نه با
  `useEffect`. پس تغییر یک بار فرستاده می‌شود، حتی در StrictMode.
- **ادغام gesture.** ویرایش‌های پشت‌سرهم با یک `key` (`nudge:<id>`، `drag:<id>`، `slider:<prop>`) یک گام undo
  می‌شوند. undo گام بالای پشته را می‌بندد، تا ویرایش بعدی به آن نچسبد.
- **محدودیت حافظه.** حداکثر ۱۰۰ گام. patchها کوچک‌اند و نیازی به snapshot کامل نیست.
- **جای کد.** هسته‌ی history و adapter آن برای هر ادیتوری مفید است (ادیتور تصویر `features/editor` هم undo
  لازم دارد)، پس در `src/shared/lib/history/` قرار می‌گیرند. اگر `apps/admin` هم لازمش داشت، به
  `packages/history` منتقل می‌شوند (`AGENTS.md`: کد مشترک بین appها در `packages/*`). recipeهای سند
  (`addObject`، `replaceObject`، `removeObject`، `setDuration`) مخصوص studio-v2 هستند و در
  `features/studio-v2/model/document.ts` می‌مانند.

---

## ۵. ذخیره‌سازی (`DocumentRepository`)

- autosave یک **subscriber** است: به `presentAtom` گوش می‌دهد، با debounce ۸۰۰ms ارسال می‌کند و ذخیره‌ها هیچ‌وقت
  هم‌پوشانی ندارند (رفتار فعلی `use-design-autosave.ts` حفظ می‌شود: revision، conflict، retry، flush هنگام
  `pagehide`).
- adapter فعلی کل سند را می‌فرستد. وقتی backend `PATCH` پذیرفت (هماهنگی با `perpix-core-api`)، adapter
  تفاضلی همان patchهای immer را می‌فرستد و هیچ کد دیگری عوض نمی‌شود (O، D).
- adapter آفلاین (IndexedDB) با همین قرارداد، پیش از شبکه می‌نویسد و قواعد offline-first سند معماری را
  دنبال می‌کند.

---

## ۶. workerها

- RPC فقط با `comlink`، از طریق یک factory: `createWorkerPort<Api>(url)` که در `shared/lib/worker/` قرار
  می‌گیرد و برای هر worker دیگر پروژه (مثلاً پردازش تصویر ادیتور قدیمی) هم استفاده می‌شود.
- داده بین thread با **transfer** جابه‌جا می‌شود، نه copy (`Comlink.transfer` برای `ImageBitmap` و
  `ArrayBuffer`).
- **Export:** worker سند را می‌گیرد، هر فریم را روی `OffscreenCanvas` با همان `paint` (بخش ۳.۲) می‌کشد و
  با `mediabunny` encode می‌کند. پیشرفت با callback از طریق `Comlink.proxy` گزارش می‌شود و لغو با
  `AbortSignal` انجام می‌شود.
- **Thumbnail:** کارت‌های طرح به‌جای stage زنده، یک `ImageBitmap` از worker نشان می‌دهند که بر اساس
  `uuid + revision` کش می‌شود.
- **fallback (L):** اگر `OffscreenCanvas` یا `VideoEncoder` نبود، adapter main thread با همان قرارداد و
  تکه‌تکه (با `scheduler.yield`) کار می‌کند.

---

## ۷. پکیج‌ها

| نیاز | پکیج | وضعیت | لایه |
|---|---|---|---|
| scene graph روی canvas | `konva`، `react-konva` | در استفاده | adapter نمایش |
| decode/encode/mux ویدیو | `mediabunny` | در استفاده | adapter `VideoEncoder` |
| patch سند، undo/redo | `immer` (^10، هم‌نسخه با `jotai-immer`) | فاز ۱ | هسته |
| state مشترک ادیتور | `jotai` (+ `jotai-immer` در صورت نیاز) | در استفاده | adapter state |
| RPC با worker | `comlink` | فاز ۲ | adapter worker |
| export و thumbnail خارج از main thread | `OffscreenCanvas` (پلتفرم) | فاز ۲ | adapter `FrameRenderer` |
| index مکانی برای snap و hit-test | `rbush` | فاز ۳ | adapter `SpatialIndex` |
| shaping و اندازه‌گیری متن فارسی | `harfbuzzjs` | فاز ۴ | adapter `TextMeasurer` |
| ریاضی رنگ (OKLCH، کنتراست، palette) | `culori` | فاز ۴ | هسته |
| حذف پس‌زمینه روی دستگاه | `@imgly/background-removal` یا `onnxruntime-web` | فاز ۵ | worker |
| اعتبارسنجی خروجی AI | `zod` | در استفاده | هسته (schema فرمان‌ها) |

رد شده‌ها: `fabric` و `pixi.js` (هم‌پوشانی با Konva)، `ffmpeg.wasm` (mediabunny با WebCodecs کافی است)،
`yjs` (تا وقتی همکاری هم‌زمان در نقشه‌ی راه نیست. patchهای immer راه را برایش باز نگه می‌دارند).
نصب هر پکیج فقط در فاز خودش انجام می‌شود و نسخه‌اش با وابستگی‌های موجود در lockfile هم‌خوان است.

---

## ۸. فازها و معیار پذیرش

هر فاز جداگانه merge می‌شود و رفتار قبلی را نمی‌شکند.

### فاز ۱ – history با Jotai و immer (انجام شد، به‌جز `splitAtom`)
- وضعیت: `shared/lib/history/` (هسته، `atomWithHistory`)، store مخصوص هر طرح در `use-design-document.ts`، undo/redo با کلید و دکمه، تست واحد `__tests__/history-core.spec.ts`. **`splitAtom` لازم نشد:** immer مرجع شیءهای تغییرنکرده را نگه می‌دارد و `ObjectNode` و `ClipRow` با `memo` فقط برای شیء تغییرکرده دوباره render می‌شوند. اگر روزی نیاز شد، افزودنش بدون تغییر API هوک ممکن است. **باقی‌مانده:** patchهای تفاضلی برای autosave (وابسته به `PATCH` در backend).
- `shared/lib/history/` (هسته و `atomWithHistory`)، recipeهای سند در `model/document.ts`، store مخصوص هر طرح.
- autosave به subscriber روی store تبدیل می‌شود.
- Ctrl/Cmd+Z و Ctrl/Cmd+Shift+Z و Ctrl+Y، به‌علاوه‌ی دکمه‌های undo/redo در header (برای لمس). کلیدها
  وقتی کاربر در فیلد تایپ می‌کند کار نمی‌کنند.
- **رفع باگ:** دو ویرایش در یک tick دیگر همدیگر را پاک نمی‌کنند. علت این بود که `apply` در
  `use-design-document.ts` سند کهنه‌ی closure را می‌خواند.
- **پذیرش:** تست واحد هسته (ادغام key، بستن گام پس از undo، محدودیت ۱۰۰، ویرایش بی‌اثر گام نمی‌سازد).
  تست Playwright: افزودن → undo → redo → ذخیره‌ی درست. یک nudge نگه‌داشته‌شده با یک undo برمی‌گردد.

### فاز ۲ – worker (export انجام شد، thumbnail باقی است)
- انجام شد: `comlink`، `shared/lib/worker/` (`createWorkerPort`)، قرارداد `paint(painter, object)` در `ObjectDefinition` (آیکون پیاده شده)، `model/paint-document.ts` (یک تابع نقاشی برای هر بستر)، `workers/render.worker.ts`، و adapter `services/frame-renderer.ts` با fallback به main thread (L). تست واحد `__tests__/studio-v2-paint-document.spec.ts`.
- **export ویدیو انجام شد:** `model/export-plan.ts` (اندازه‌ی زوج، حداکثر ۱۹۲۰، ۳۰fps)، `workers/export-video.ts` (فریم‌ها با `paintDocument` روی `OffscreenCanvas` و encode با `mediabunny` به `BufferTarget`)، `workers/export.worker.ts`، `services/video-exporter.ts`، هوک `use-video-export.ts` و `ExportButton` در header با پیشرفت و لغو. codec با `getFirstEncodableVideoCodec` انتخاب می‌شود (mp4: avc، webm: vp9 سپس vp8).
- **قاعده‌ی worker:** کد worker هرگز `objects/registry` (تعریف‌های UI) را import نمی‌کند، چون پنل‌ها و ترجمه را به bundle می‌کشد و build می‌شکند. نقاشی در `objects/painters.ts` (`ObjectPainter`) جداست. bundle worker هنگام نوشتن حدود ۲۵۶KB است و react و paraglide ندارد.
- **باقی‌مانده:** thumbnail کارت‌ها: لیست طرح‌ها فعلاً `document` ندارد (`designSummarySchema`) و کارت‌ها `SizeThumb` ساده نشان می‌دهند. thumbnail به یک فیلد یا endpoint در backend نیاز دارد. تا وقتی هیچ کدی `createFrameRenderer` را import نکند، bundler worker را وارد build نمی‌کند، پس بسته‌شدن worker باید با اولین مصرف‌کننده بررسی شود.
- **پذیرش:** export ویدیوی ۱۰ ثانیه‌ای هیچ long task بالای ۵۰ms روی main thread ندارد.

### فاز ۳ – index مکانی (به تعویق افتاد: اندازه‌گیری شد)
- اندازه‌گیری `snapBounds` در هر فریم drag: ۲۰۰ شیء ≈ ۰٫۱۹ms، ۱۰۰۰ شیء ≈ ۰٫۴۴ms، ۵۰۰۰ شیء ≈ ۲ms. پس `rbush` تا وقتی طرح‌ها از چند هزار شیء نگذشته‌اند لازم نیست. فقط وقتی پروفایل واقعی خلاف این را نشان داد اضافه شود.
- port `SpatialIndex` با adapter linear و `rbush`، و یک **suite تست مشترک** که هر دو adapter باید از آن
  بگذرند (L). جایگزینی `targets` در `design-canvas.tsx` و snap clipها در تایم‌لاین.
- **پذیرش:** drag با ۵۰۰ شیء در ۶۰fps روی پروفایل موبایل.

### فاز ۴ – متن
- **وضعیت:** نوع `text` با اندازه‌گیری و شکست خط روی canvas انجام شده (`objects/text/`): `text-layout.ts` خالص و
  تست‌شده، `text-painter.ts` مشترک بین ادیتور (Konva `Shape`) و export، و ویرایش در پنل با `<textarea>` (نه روی بوم).
  باقی‌مانده: harfbuzz، ویرایش درجا، `culori`، و بارگذاری فونت داخل worker (فعلاً در worker به `system-ui` برمی‌گردد).
- نوع شیء `text` با `TextMeasurer` (canvas، سپس harfbuzz)، ویرایش با `<textarea>` روی بوم، `culori` برای
  palette و کنتراست.
- **پذیرش:** متن فارسی و مخلوط با انگلیسی در ادیتور، export و thumbnail هم‌اندازه و یکسان است.

### فاز ۵ – AI
- **وضعیت:** هسته انجام شده: `model/design-command.ts` (`DesignCommand` با zod، `parseCommands` که کل پاسخ را رد یا
  قبول می‌کند، `commandsRecipe` که همه‌ی فرمان‌ها را یک recipe می‌کند و `DesignAssistant` port) و
  `runCommands` در `useDesignDocument` که یک گام history می‌سازد. تست واحد دارد. باقی‌مانده: adapter
  backend، UI پرامپت و تست Playwright با پاسخ mock.
- `DesignCommand` به‌شکل union در `zod` (`add`، `update`، `remove`، `setDuration`، …). پاسخ مدل validate می‌شود،
  به recipe تبدیل می‌شود و **یک گام history** است، پس هر تغییر AI با یک undo برمی‌گردد. فرمان نامعتبر رد
  می‌شود و سند را نمی‌شکند.
- **پذیرش:** تست واحد تبدیل فرمان به recipe. تست Playwright با پاسخ mock شده.

---

## ۹. بودجه‌ی پرفورمنس

- پخش ۶۰fps با ۲۰۰ شیء روی گوشی میان‌رده. هیچ long task بالای ۵۰ms هنگام پخش، drag یا zoom.
- یک ویرایش فقط node و ردیف همان شیء را render می‌کند (`splitAtom` + `memo` + controllerهای پایدار).
- `devicePixelRatio` برای همه‌ی stageها حداکثر ۲ است. bitmap cache اشیاء با گام نیم تغییر می‌کند
  (`design-canvas.tsx`).
- canvasهای طولانی virtualize می‌شوند: فقط ردیف‌ها و آیتم‌های در دید کشیده می‌شوند.
- لایه‌ها بر اساس نرخ تغییر جدا می‌شوند: ایستا (grid، خط‌کش)، اشیاء، تعاملی (transformer، playhead).

## ۱۰. تست

- هسته: تست واحد با `vp test` در `apps/app/__tests__/studio-v2-*.spec.ts` (یا تست‌های `shared/lib/history`).
- adapterهای یک port: suite مشترک قرارداد.
- رفتار: Playwright در `features/studio-v2/_tests/` با انتخاب بر اساس role، متن یا `data-*`.
- پرفورمنس: سناریوی Playwright با `PerformanceObserver` برای long task روی viewport موبایل.
