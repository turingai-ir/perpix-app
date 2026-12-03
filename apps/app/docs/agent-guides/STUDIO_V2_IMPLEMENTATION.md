# راهنمای اجرایی Studio v2

> برای: مهندس (یا agent) که بدون زمینه‌ی قبلی باید کار را پیاده کند. «چرا» در
> [STUDIO_V2_PERFORMANCE.md](STUDIO_V2_PERFORMANCE.md) است؛ اینجا فقط «چه چیز، در کدام فایل، با چه امضا، با کدام تست».
> وضعیت کد: ۲ دسامبر ۲۰۲۶، شاخه‌ی `chore/monorepo`، همه‌ی مسیرها نسبت به `apps/app/src/features/studio-v2/`.

## ۰. قبل از شروع

### قواعد ثابت (از `AGENTS.md`)
- بدون نصب، ارتقا یا حذف پکیج مگر کاربر صریحاً بگوید. هر تسکی که پکیج می‌خواهد با «⚠ نیاز به تأیید نصب» علامت خورده.
- `src/shared/api/api.ts` را دستی نویس. فقط `pnpm --filter perpix-app scripts:generate-api`، وقتی backend عوض شد.
- `src/shared/i18n/locales/fa.json` را کامل نخوان. با جستجوی `"studioV2": {` (زیر `features`) فقط همان بلوک را ببین. فقط `fa.json` وجود دارد.
- متن کاربر فقط با `t("features.studioV2....")`. رنگ UI از token، نه hex.
- بدون `any`، بدون ternary تودرتو، کامپوننت و هوک زیر ~۱۰۰ خط.
- commit فقط وقتی کاربر خواست. بعد از تغییر کد: `graphify update .` از ریشه‌ی مخزن.
- پاسخ به کاربر فارسی.

### دستورها (از `apps/app`)
| کار | دستور |
|---|---|
| typecheck | `pnpm typecheck` |
| lint | `pnpm lint` |
| یک فایل تست | `pnpm exec playwright test src/features/studio-v2/_tests/<file>.spec.ts --project=chromium` |
| همه‌ی تست‌های studio | `pnpm exec playwright test src/features/studio-v2/_tests --project=chromium` |
| build | `pnpm build` |

- **تست واحد هم Playwright است:** فایل `_tests/*.spec.ts` با `import { expect, test } from "@playwright/test"`، بدون `page`
  (نمونه: `features/generation/_tests/model-price.spec.ts`). `webServer` سرور dev را بالا می‌آورد.
- **تست روی ماژول در مرورگر** (برای هر چیزی که `OffscreenCanvas`، `indexedDB` یا `Worker` می‌خواهد): بعد از
  `page.goto("/")`، با `page.evaluate(async () => { const m = await import("/src/features/studio-v2/..."); ... })`.
  سرور dev مسیر source را سرو می‌کند.
- **اگر `chromium` ورژن مورد انتظار Playwright نصب نبود** (در ۲ دسامبر ۱۲۵۵ نبود و ۱۲۴۸ بود): یک config موقت خارج از مخزن بساز
  که config پروژه را extend کند و `launchOptions.executablePath` بدهد. آن config را commit نکن.

### روش کار هر تسک
۱. تست را اول بنویس و شکستنش را ببین (قرمز). ۲. کد حداقلی تا سبز. ۳. `pnpm typecheck` و `pnpm lint`. ۴. تست‌های
Playwright موجود studio (`_tests/studio-v2-designs.spec.ts`، ۳۳ تست) هنوز سبز باشند. ۵. تسک بعدی.

### وضعیت پایه‌ی کد (برای مقایسه)
خطوط (بدون تست): `components/` ۳۰۸۷، `objects/` ۱۱۱۰ (۱۵۳۲ خط آن `icon-paths.json`)، `hooks/` ۹۷۵، `model/` ۹۳۰،
`workers/` ۲۱۰، `services/` ۱۴۱. تست unit برای studio-v2 **هیچ‌کدام وجود ندارد** (فقط Playwright). این راهنما اولین‌ها را اضافه می‌کند.

### نقشه‌ی کد فعلی (آنچه باید بدانی)
| فایل | چه می‌کند |
|---|---|
| `model/document.ts` | نوع `DesignDocument {duration, objects}`، `parseDocument` (آسان‌گیر: شیء خراب حذف می‌شود)، recipeهای immer (`addObject`، `replaceObject`، `removeObject`، `setDuration`) |
| `model/timeline.ts` | زمان‌ها با دقت ۰.۱ ثانیه، `isVisibleAt`، `boundariesOf`، `bandAt`، `fitClip`، `moveClip`… |
| `model/paint-document.ts` | `paintDocument(painter, document, size, time)`: روی هر `CanvasRenderingContext2D` یا `OffscreenCanvasRenderingContext2D` می‌کشد |
| `model/export-plan.ts` | `planExport`، `frameTime`، `EXPORT_FPS = 30`، `EXPORT_MAX_SIDE = 1920` |
| `model/design-command.ts` | `DesignCommand` (op: add، update، remove، setDuration) با zod، `commandsRecipe` (همه‌ی فرمان‌ها یک گام history)، `DesignAssistant` (فقط interface) |
| `objects/base.ts` | `baseObjectSchema` (id، x، y، width، height، rotation، start، duration)، `ObjectPainter`، `ObjectDefinition` |
| `objects/registry.ts` و `objects/painters.ts` | ثبت نوع‌ها (`icon`، `text`). نوع جدید در **هر دو** + `design-object.ts` ثبت می‌شود |
| `hooks/use-design-document.ts` | store Jotai برای هر طرح، `atomWithHistory`، اتصال به autosave |
| `hooks/use-design-autosave.ts` | ذخیره با `PUT` و `revision` پس از ۸۰۰ms، ۴۰۹ = conflict |
| `hooks/use-playhead.ts` | کلاس `Playhead` بر پایه‌ی rAF؛ زمان خارج از state React |
| `components/design-canvas.tsx` | Konva؛ در `useLayoutEffect` با `bandAt` نودها را نشان/پنهان می‌کند |
| `components/object-node.tsx` | قاب هر object روی Konva |
| `workers/export-video.ts` | حلقه‌ی export (CanvasSource از mediabunny، `BufferTarget` در RAM) |
| `workers/render-frame.ts` و `services/frame-renderer.ts` | رندر یک فریم؛ adapter worker و main-thread |
| `shared/lib/history/` | `history-core.ts` (immer patch)، `atom-with-history.ts` |
| `shared/lib/worker/create-worker-port.ts` | `createWorkerPort`، `callback` (comlink) |

> تذکر: در کد، ذخیره با `PUT /api/v1/studio/designs/{uuid}` است، نه `PATCH`.

## ۱. تصمیم‌های نهایی (اختلاف با سند معماری)

هنگام نوشتن این راهنما کد واقعی خوانده شد و چند چیز ساده‌تر شد. این‌ها **بر سند معماری مقدمند**:

| موضوع | سند معماری | این راهنما | دلیل |
|---|---|---|---|
| پوشه‌ها | `core/schema`، `core/animation`، `core/renderer`، `core/export` | **بدون `core/`**. در پوشه‌های موجود (`model/`، `objects/`، `workers/`، `services/`) و سه پوشه‌ی تازه: `storage/`، `export/`، `renderer/` | جابه‌جایی فایل بدون سود، فقط ریسک. قاعده‌ی ایزوله‌بودن (بدون react/konva/jotai در فایل‌هایی که worker import می‌کند) سر جایش می‌ماند |
| انیمیشن | keyframe عمومی و ارزیاب درون‌یاب | **ورود/خروج با preset**: `animation: { in?, out? }`، فرمول بسته، بدون جست‌وجوی keyframe | هر فرمان امروز یک دکمه‌ی ورود/خروج است. ویرایش مقدار پایه (x و y) همیشه با انیمیشن سازگار می‌ماند. keyframe بعداً بدون شکستن اسکیما اضافه می‌شود (`animation.tracks?`) |
| اکشن‌ها | «Semantic Action Dispatcher» جدید | **همان `DesignCommand` + `commandsRecipe`**؛ فقط op `animate` اضافه می‌شود | از قبل یک گام history و اعتبارسنجی کامل قبل از اعمال دارد |
| اسکیمای union | `z.discriminatedUnion` روی objectها | **رجیستری موجود** (`OBJECT_DEFINITIONS[kind].schema`) | union فهرست سومی برای نگه‌داری است (قاعده‌ی سه‌تایی). `parseObject` همین الان بر اساس `kind` dispatch می‌کند |
| `version` درون سند | `version: 2` در JSON | **ستون `schema_version` سرور** (`DOCUMENT_SCHEMA_VERSION`) | سرور از قبل نگه می‌دارد |
| `lru-cache` | فاز ۲ | **نصب نمی‌شود تا اولین کش واقعاً ساخته شود** (کش تصویر در فاز ۲ب یا لایه‌ی ثابت در فاز ۳) | امروز تنها `Map` کش `path2dCache` در `icon-catalog.ts` است که به اندازه‌ی کاتالوگ محدود است |
| Clock (port) | فاز ۴ج | **فقط وقتی اولین object صدا/ویدیو ساخته شد** | تا آن موقع مصرف‌کننده ندارد و `Playhead` کافی است |
| شیء ویدیو/صدا | بخش ۴ | **در این فازها نیست** | محصول امروز فقط `icon` و `text` دارد. پیش‌نیاز بخش ۴ (دیکود، proxy، ring buffer) یک فاز محصول جدا است |

---

# فاز ۱ — هسته‌ی داده: انیمیشن ورود/خروج، `fps`، نسخه‌ی اسکیما

**هدف:** هر object بتواند حین پخش و در export با preset وارد و خارج شود؛ سند `fps` داشته باشد؛ طرح‌های قدیمی بی‌تغییر باز شوند.
**بودجه:** `components/` حداکثر ۸۰ خط بزرگ‌تر شود (فقط پنل انیمیشن).

## P1-01 · نوع‌های انیمیشن
**فایل جدید:** `model/animation/animation.ts` (فقط `zod`؛ بدون import از `objects/`، `react`، `konva`).

```ts
import { z } from "zod";

export const ANIMATION_PRESETS = ["fade", "slideUp", "slideDown", "slideLeft", "slideRight", "zoom"] as const;
export const ANIMATION_EASES = ["linear", "easeOut", "easeInOut"] as const;
export const MIN_EFFECT = 0.1;
export const MAX_EFFECT = 3;
export const DEFAULT_EFFECT_DURATION = 0.6;

export const effectSchema = z.object({
  preset: z.enum(ANIMATION_PRESETS),
  /** In seconds. */
  duration: z.number().min(MIN_EFFECT).max(MAX_EFFECT),
  ease: z.enum(ANIMATION_EASES).default("easeOut"),
});
export const animationSchema = z.object({ in: effectSchema.optional(), out: effectSchema.optional() });
export type Effect = z.infer<typeof effectSchema>;
export type Animation = z.infer<typeof animationSchema>;
```

معنی presetها (جهت = حرکت روی صفحه):
- `fade`: فقط شفافیت.
- `slideUp`: ورود از پایین به بالا؛ خروج به بالا. `slideDown` برعکس. `slideLeft`: ورود از راست به چپ؛ خروج به چپ. `slideRight` برعکس.
- `zoom`: ورود از ۵۰٪ تا ۱۰۰٪ اندازه؛ خروج از ۱۰۰٪ تا ۵۰٪.
- همه‌ی presetها هنگام حرکت محو هم می‌شوند.

**تست:** `_tests/animation-schema.spec.ts`: preset نامعتبر رد می‌شود؛ `duration` ۰.۰۵ و ۵ رد؛ `ease` پیش‌فرض `easeOut`؛ `{}` معتبر است.

## P1-02 · ارزیاب (تابع خالص)
**فایل جدید:** `model/animation/pose.ts`.

```ts
export interface Pose { dx: number; dy: number; scale: number; opacity: number }
export const REST_POSE: Pose = Object.freeze({ dx: 0, dy: 0, scale: 1, opacity: 1 });

type Animated = Pick<BaseObject, "start" | "duration" | "width" | "height" | "animation">;
export const hasAnimation = (object: Pick<BaseObject, "animation">): boolean =>
  object.animation.in !== undefined || object.animation.out !== undefined;
export function poseAt(object: Animated, time: number): Pose;
```

فرمول (همه‌ی زمان‌ها ثانیه):
1. اگر `animation.in` و `animation.out` نباشد: `REST_POSE` (**همان reference**، بدون ساخت شیء).
2. `entering = ease(clamp((time - start) / in.duration, 0, 1))`؛ بدون `in` برابر ۱.
3. `leaving = ease(clamp((start + duration - time) / out.duration, 0, 1))`؛ بدون `out` برابر ۱.
4. اگر هر دو ۱: `REST_POSE`.
5. شیء تازه `{dx:0, dy:0, scale:1, opacity:1}`. برای هر طرفِ کمتر از ۱ با `v` و `hidden = 1 - v`، `dir = +1` برای ورود و `-1` برای خروج:
   - `opacity *= v` (همه‌ی presetها)
   - `slideUp`: `dy += dir * hidden * height`. `slideDown`: `dy -= dir * hidden * height`.
   - `slideLeft`: `dx += dir * hidden * width`. `slideRight`: `dx -= dir * hidden * width`.
   - `zoom`: `scale *= 0.5 + 0.5 * v`.
6. easingها: `linear: t => t`؛ `easeOut: t => 1 - (1 - t) ** 3`؛ `easeInOut: t => t < 0.5 ? 4*t*t*t : 1 - (-2*t + 2) ** 3 / 2`.

**تست‌ها (`_tests/pose.spec.ts`)، همه با `ease: "linear"` مگر گفته شود:**
- بدون انیمیشن: `poseAt(o, t)` `toBe(REST_POSE)`.
- `fade` ورود 1s، شروع clip در ۲: در ۲ → `opacity 0`؛ در ۲.۵ → `0.5`؛ در ۳ و بعد → `toBe(REST_POSE)`.
- `slideUp` ورود، `height 100`: در ابتدا `dy = +100`، `opacity 0`؛ وسط `dy = 50`.
- `slideUp` خروج، clip ۲ تا ۵، `duration 1`: در ۵ → `dy = -height`، `opacity 0`؛ در ۴ → rest.
- `slideLeft` ورود: `dx = +width` ابتدا؛ خروج: `dx = -width` انتها. `slideRight` علامت‌ها برعکس.
- `zoom` ورود: `scale 0.5` در ابتدا. خروج: `scale 0.5` در انتها.
- زمان قبل از `start` پوز ورود را در `v = 0` می‌دهد (clamp)، زمان بعد از پایان clip پوز خروج را در `v = 0`.
- ورود و خروج هم‌زمان (clip کوتاه‌تر از مجموع): `opacity` حاصل‌ضرب دو طرف است.
- `easeOut(0.5) = 0.875`؛ `easeInOut(0.5) = 0.5`؛ هر دو یکنوا روی ۰..۱.
- `REST_POSE` منجمد است: نوشتن روی آن در strict mode خطا می‌دهد.

## P1-03 · فیلدهای تازه روی هر object
**ویرایش:** `objects/base.ts`.

```ts
import { animationSchema, type Animation } from "../model/animation/animation";

export const baseObjectSchema = z.object({
  /* ...فیلدهای موجود... */
  /** 0 is clear, 1 is solid. */
  opacity: z.number().min(0).max(1).default(1),
  /** How the object comes in and goes out of the design. */
  animation: animationSchema.default({}),
});

/** What a new object starts with for the fields above. */
export const BASE_DEFAULTS: Pick<BaseObject, "opacity" | "animation"> = { opacity: 1, animation: {} };
```

سپس `createTextObject` (`objects/text/text-model.ts`) و `createIconObject` (`objects/icon/icon-model.ts`) را با `...BASE_DEFAULTS` به شیء برگشتی اضافه کن؛ بدون این، typecheck خطا می‌دهد. `Timing` (`model/timeline.ts`) تغییر نمی‌کند.

**تست (`_tests/object-schema.spec.ts`):**
- شیء قدیمی (بدون `opacity` و `animation`) با `textObjectSchema.parse` پارس می‌شود و `opacity === 1`، `animation` برابر `{}`.
- `opacity` ۱.۲ رد می‌شود.
- `createTextObject("سلام", {width:1080,height:1080}, {start:0,duration:3})` هر دو فیلد را دارد.

## P1-04 · `fps` و نسخه‌ی اسکیما
**ویرایش:** `model/document.ts`.

۱. ثابت‌ها:
```ts
export const DOCUMENT_SCHEMA_VERSION = 2;
export const ALLOWED_FPS = [24, 30, 60] as const;
export const DEFAULT_FPS = 30;
export type DocumentFps = (typeof ALLOWED_FPS)[number];
```
۲. نوع: `DesignDocument = { fps: DocumentFps; duration: number; objects: DesignObject[] }`. `EMPTY_DOCUMENT` با `fps: DEFAULT_FPS`.
۳. مهاجرت:
```ts
type Raw = Record<string, unknown>;
const MIGRATIONS: Record<number, (raw: Raw) => Raw> = {
  1: (raw) => ({ ...raw, fps: DEFAULT_FPS }), // 1 → 2
};
export const isSupportedVersion = (version: number) => version >= 1 && version <= DOCUMENT_SCHEMA_VERSION;
export function migrate(raw: Raw, from: number): Raw; // از `from` تا DOCUMENT_SCHEMA_VERSION، یک‌به‌یک
```
۴. `parseDocument(raw: unknown, schemaVersion = 1)`: اگر `raw` شیء نبود → `EMPTY_DOCUMENT`؛ وگرنه `migrate` و بعد منطق فعلی؛ `fps` اگر در `ALLOWED_FPS` نبود → `DEFAULT_FPS`.
۵. `use-design-document.ts`: `parseDocument(design.document, design.schema_version)`.
۶. نسخه‌ی تازه‌تر از ویرایشگر: در `components/design-page.tsx` (خط ~39)، **قبل از** رندر `DesignEditor`:
   `if (design.isSuccess && !isSupportedVersion(design.data.schema_version))` → `StudioV2Screen` با `DesignsError message={t("features.studioV2.design.newerVersion")}` و **بدون** `onRetry`؛ ویرایشگر نباید باز شود چون ذخیره‌اش فیلد ناشناخته را پاک می‌کند.
۷. i18n: `features.studioV2.design.newerVersion` = «این طرح با نسخه‌ی جدیدتری ساخته شده. برنامه را به‌روز کنید.»

**تست‌ها:**
- `_tests/document.spec.ts`: سند ورژن ۱ `{duration: 5, objects: [icon بدون opacity]}` → `fps 30`، `opacity 1`، `animation {}`؛ `fps: 45` → ۳۰؛ `fps: 60` می‌ماند؛ `raw = null` → خالی؛ شیء با `kind` ناشناخته حذف می‌شود و بقیه می‌مانند؛ `isSupportedVersion(3) === false`.
- Playwright (به `studio-v2-designs.spec.ts` اضافه کن): mock طرحی با `schema_version: 3`؛ صفحه پیام «برنامه را به‌روز کنید» را نشان می‌دهد و **هیچ `PUT` ارسال نمی‌شود**.
- موجود: طرح mock با `schema_version: 1` و `document: {}` همچنان باز می‌شود و ذخیره‌اش `schema_version: 2` می‌فرستد (تست‌های autosave موجود را اگر `schema_version: 1` را assert می‌کنند به ۲ تغییر بده).

## P1-05 · کشیدن انیمیشن (export و thumbnail)
**ویرایش:** `model/paint-document.ts`.

```ts
const paintByKind = (painter: Painter, object: DesignObject) => paintOf(object).paint(painter, object);

export function paintDocument(painter, document, size, time, paintObject = paintByKind): void
```
داخل حلقه، به‌جای `translate/rotate` فعلی:
```ts
const pose = poseAt(object, time);
painter.save();
painter.globalAlpha = object.opacity * pose.opacity;
painter.translate(object.x + pose.dx, object.y + pose.dy);
painter.rotate((object.rotation * Math.PI) / 180);
if (pose.scale !== 1) painter.scale(pose.scale, pose.scale);
painter.translate(-object.width / 2, -object.height / 2);
paintObject(painter, object);
painter.restore();
```
پارامتر `paintObject` برای تست است (جلوگیری از لود فونت و آیکن).

**تست (`_tests/paint-document.spec.ts`):** با یک `Painter` ضبط‌کننده (Proxy که فراخوانی متد و set ویژگی را ثبت می‌کند؛ `as unknown as Painter`) و `paintObject` ساختگی:
- شیء بدون انیمیشن: `globalAlpha = opacity`، `translate(x, y)`، بدون `scale`.
- `fade` ورود در نیمه با linear: `globalAlpha` برابر ۰.۵ ضرب `opacity`.
- `slideUp` در ابتدا: `translate(x, y + height)`.
- `zoom` در ابتدا: `scale(0.5, 0.5)` فراخوانی می‌شود.
- شیء خارج از clip هیچ چیز نمی‌کشد (`isVisibleAt`).
- ترتیب z: شیء اول قبل از دوم کشیده می‌شود.

## P1-06 · export با fps سند
**ویرایش:** `workers/export-video.ts`، خط `planExport({...})`: آرگومان دوم را بده: `planExport({ ... }, request.document.fps)`.
(`planExport(design, fps = EXPORT_FPS, maxSide)` از قبل `fps` می‌گیرد.) `frameTime(index, plan)` همان می‌ماند.

**تست (`_tests/export-plan.spec.ts`):** `planExport({width:1080,height:1350,duration:5})` → `frames 150`، `fps 30`، `width 1080`، `height 1350`؛ با fps ۶۰ → ۳۰۰؛ ابعاد فرد (`1081×1351`) به زوج گرد می‌شود؛ طرح 4000×3000 با `maxSide 1920` → `1920×1440` و `scale ≈ 0.48`؛ `frameTime(30, plan30) = 1`.
**Playwright:** تست export موجود (`studio-v2-designs.spec.ts`، «a design is exported as a video…») هنوز سبز است.

## P1-07 · پخش انیمیشن روی بوم
**ویرایش‌ها:**

۱. `components/object-node.tsx`: به `<Group>` اضافه کن `opacity={object.opacity}`.

۲. `hooks/use-bitmap-cache.ts`: از `look` این‌ها هم خارج شوند: `start`، `duration`، `opacity`، `animation` (این‌ها ظاهر bitmap را عوض نمی‌کنند):
```ts
const { x: _x, y: _y, rotation: _r, start: _s, duration: _d, opacity: _o, animation: _a, ...look } = object;
```

۳. `components/design-canvas.tsx`، `useLayoutEffect` پخش (خط ~139 تا ~180). ساختار فعلی: `apply(time)` با `bandAt` زودتر برمی‌گردد اگر band عوض نشده. این باید حفظ شود برای نمایان/پنهان؛ اما پوزها **باید هر فریم** اعمال شوند:
```ts
const animated = objects.filter(hasAnimation); // یک بار، بیرون از apply
const nodes = new Map<string, Konva.Node>();    // یک بار پر شود: layer.getChildren() با node.id()
const applyPoses = (time: number) => {
  // فقط حین پخش؛ وقتی ایستاده، همه چیز در حالت rest است تا ویرایش با مقدار پایه یکی باشد.
  const live = playhead?.playing ?? false;
  let changed = false;
  for (const object of animated) {
    const node = nodes.get(object.id);
    if (!node) continue;
    const pose = live ? poseAt(object, time) : REST_POSE;
    // تنها اگر عوض شده دست بزن
    ...node.position / node.opacity / node.scale
  }
  if (changed) layer.batchDraw();
};
```
- `apply(time)` را طوری بازنویسی کن که بعد از منطق band، `applyPoses(time)` **خارج از early-return** صدا زده شود.
- علاوه بر `playhead.subscribe(apply)`، `playhead.subscribeState(() => applyPoses(playhead.time))` را اشتراک بگیر (با pause همه به rest برگردند). هر دو unsubscribe در cleanup.
- `node.position({ x: object.x + pose.dx, y: object.y + pose.dy })`؛ `node.opacity(object.opacity * pose.opacity)`؛ `node.scale({ x: pose.scale, y: pose.scale })`. (گروه با `offsetX/offsetY` مرکز است، پس scale دور مرکز است.)
- قاعده‌ی ۱ guardrail: داخل `applyPoses` هیچ immer، setState و کار O(n) روی همه‌ی objectها نیست؛ فقط `animated`.
- **محدودیت پذیرفته‌شده:** مقبض‌ها (Transformer) و «ghost» object انتخاب‌شده حین پخش دنبال انیمیشن نمی‌روند. پس از pause درست می‌شوند.

**تست Playwright (`studio-v2-designs.spec.ts`):** helper موجود `iconShown` مرکز کاغذ را با `getImageData` می‌خواند. یک helper مشابه `pixelAt(page, xFraction, yFraction)` بساز. سناریو: آیکن اضافه کن (۳ ثانیه از صفر)، پنل انیمیشن (P1-09) → ورود «محو»، timeline را باز کن و play بزن. بلافاصله بعد از play، مرکز شفافیت کمتر از ۱ دارد (آلفای پیکسل < ۲۵۵ و > ۰ یا ۰)؛ بعد از ۱ ثانیه آلفای کامل ۲۵۵. بعد از pause (یا پایان) همه rest است. **از `waitForTimeout` فقط برای پخش زنده استفاده کن و با `expect.poll` بخوان.**

## P1-08 · فرمان `animate` و `opacity` برای AI
**ویرایش:** `model/design-command.ts`.
- `patchSchema` ← `opacity: z.number().min(0).max(1)`.
- op تازه در `designCommandSchema`:
```ts
z.object({
  op: z.literal("animate"),
  id: z.string(),
  /** null removes the effect; absent leaves it. */
  in: effectSchema.nullable().optional(),
  out: effectSchema.nullable().optional(),
}),
```
- در `commandsRecipe`، شاخه‌ی `else` پایین، قبل از `remove/update`: op `animate` شیء را پیدا می‌کند (نبودنش `continue`)، و `draft.objects[index].animation = {...}` را از ترکیب موجود و `in/out` می‌سازد (`null` کلید را حذف می‌کند).
- `create()` برای شیء تازه `...BASE_DEFAULTS` را از سازنده‌ها می‌گیرد؛ تغییر دیگری لازم نیست.

**تست (`_tests/design-command.spec.ts`)** با `produce` از `immer`:
- `parseCommands([{op:"animate", id:"a", in:{preset:"fade", duration:0.5}}])` معتبر؛ `preset: "spin"` نامعتبر و `ok: false`.
- `commandsRecipe` روی سندی با یک شیء: `animate in` → `animation.in.preset === "fade"` و `ease === "easeOut"`.
- `animate in: null` حذف می‌کند و `out` را دست‌نخورده می‌گذارد.
- `animate` برای id ناموجود بی‌اثر است و بقیه‌ی فرمان‌ها اعمال می‌شوند.
- `update` با `opacity: 0.4` اعمال می‌شود؛ `opacity: 2` کل `parseCommands` را رد می‌کند.
- یک `applyPatches`-گام: `atomWithHistory` با `commandsRecipe` شامل `add + animate` **یک** `undo` می‌خواهد (از `shared/lib/history/history-core.ts`: `edit` سپس `undo`).

## P1-09 · پنل انیمیشن (UI)
**فایل جدید:** `components/animation-panel.tsx` (≤ ۸۰ خط). الگو را از `objects/text/text-edit-panel.tsx` و `components/responsive-panel.tsx` بخوان (همان پنل پایین‌کشو/دیالوگ).
- دکمه‌ی «انیمیشن» در dock وقتی object انتخاب است. **dock یک ردیف با ارتفاع ثابت است** (`design-dock.tsx`)؛ دکمه را در slot `selection.properties` در `DesignEditor` کنار `Properties` نوع object بگذار (`<>{Properties && <Properties .../>}<AnimationButton .../></>`)؛ پنل خودش در `ResponsivePanel` باز می‌شود، پس ارتفاع dock عوض نمی‌شود.
- محتوا: دو گروه «ورود» و «خروج»، هر کدام یک انتخاب از: «بدون» + ۶ preset. با انتخاب، `replace({ ...selected, animation: {...selected.animation, in: { preset, duration: DEFAULT_EFFECT_DURATION, ease: "easeOut" }} })` (با «بدون» کلید حذف می‌شود). از `replace` موجود استفاده کن تا هر انتخاب یک گام history باشد.
- دکمه‌ی «پیش‌نمایش»: timeline را باز می‌کند (اگر بسته است)، `playhead.seek(selected.start)` و `playhead.play()`.
- **کلیدهای i18n** (زیر `features.studioV2.animation`): `title` «انیمیشن»، `in` «ورود»، `out` «خروج»، `none` «بدون»، `preview` «پیش‌نمایش»، `presets.fade` «محو»، `presets.slideUp` «حرکت به بالا»، `presets.slideDown` «حرکت به پایین»، `presets.slideLeft` «حرکت به چپ»، `presets.slideRight` «حرکت به راست»، `presets.zoom` «بزرگ‌نمایی». سپس `pnpm typecheck` (`perpix-i18n compile` را هم اجرا می‌کند).
- اندازه‌ی لمس را دستی ندهید (`pointer-coarse:` را `shared/ui` مدیریت می‌کند).

**تست Playwright:** object انتخاب می‌شود، «انیمیشن» → «ورود: محو» انتخاب می‌شود؛ ذخیره‌ی خودکار `document.objects[0].animation.in.preset === "fade"` می‌فرستد؛ undo آن را برمی‌دارد.

## P1-10 · پایان فاز ۱
- [ ] همه‌ی specهای تازه و ۳۳ تست قبلی سبز (chromium).
- [ ] `pnpm typecheck`، `pnpm lint` بدون خطای تازه. `pnpm build` موفق.
- [ ] `REFACTOR_STATUS.md` و بخش ۱۴ `STUDIO_V2_PERFORMANCE.md` به‌روز: «فاز ۱ انجام شد» با تاریخ و تعداد تست‌ها.
- [ ] خطوط پوشه‌ها دوباره شمرده و در بخش «وضعیت پایه» همین راهنما ثبت.
- [ ] `graphify update .`

---

# فاز ۲ — داده‌ی محلی با مالک، پاک‌سازی و پیش‌نویس

**هدف:** هر بایت محلی (IndexedDB و OPFS) به یک طرح وصل است و با انقضا یا حذف همان طرح پاک می‌شود؛ پیش‌نویس ذخیره‌ی ناموفق با reload گم نمی‌شود؛ نشت منبع در تست دیده می‌شود.
**پکیج جدید لازم نیست** (`idb-keyval` موجود است).

## P2-01 · دیتابیس محلی با durability آرام
**فایل جدید:** `storage/store.ts`. `idb-keyval` یک `UseStore` سفارشی می‌پذیرد؛ همان را می‌دهیم تا تراکنش‌ها `relaxed` باشند:

```ts
import type { UseStore } from "idb-keyval";

const DB_NAME = "perpix-studio";
const STORE_NAME = "kv";
let opened: Promise<IDBDatabase> | undefined;

const open = (): Promise<IDBDatabase> =>
  (opened ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
    request.onsuccess = () => {
      const db = request.result;
      // Another tab upgrading or deleting the database must not be blocked by this connection.
      db.onversionchange = () => { db.close(); opened = undefined; };
      resolve(db);
    };
    request.onerror = () => { opened = undefined; reject(request.error); };
  }));

/** Every transaction is `relaxed`: a crash may lose the last write, which only means one chunk is rendered again. */
export const studioStore: UseStore = (mode, run) =>
  open().then((db) => run(db.transaction(STORE_NAME, mode, { durability: "relaxed" }).objectStore(STORE_NAME)));
```
سپس `get`، `set`، `setMany`، `del`، `delMany` از `idb-keyval` را با `studioStore` به‌عنوان آرگومان آخر صدا می‌زنیم. برای کلیدها با پیشوند، `studioStore("readonly", (s) => s.getAllKeys(IDBKeyRange.bound(prefix, prefix + "￿")))` (چون `keys()` همه را می‌خواند).

**تست (`_tests/storage.spec.ts`، در مرورگر با `page.evaluate` و import از `/src/features/studio-v2/storage/store.ts`):** `set` سپس `get` همان مقدار؛ `setMany` سه کلید در یک تراکنش (با `get` هر سه برمی‌گردند)؛ `setMany` با مقدار غیرقابل clone (تابع) **هیچ‌کدام** را نمی‌نویسد (اتمیک)؛ پیشوند `design/a/` فقط کلیدهای خودش را می‌دهد و `design/ab/...` را نه.

## P2-02 · کلیدها (تنها جایی که رشته‌ی کلید ساخته می‌شود)
**فایل جدید:** `storage/keys.ts` (خالص).
```ts
export const DESIGN_KINDS = ["export-job","export-chunk","export-output","snapshot","draft","thumbnail","waveform","proxy"] as const;
export type DesignKind = (typeof DESIGN_KINDS)[number];

export const designKey = (designId: string, kind: DesignKind, id: string) => `design/${designId}/${kind}/${id}`;
export const designPrefix = (designId: string) => `design/${designId}/`;
export const metaKey = (designId: string) => `design/${designId}/meta`;
export const assetKey = (sha256: string) => `asset/${sha256}`;
/** Data that belongs to the device, not to a design (the benchmark). The only keys outside `design/`. */
export const globalKey = (name: "benchmark") => `meta/${name}`;
export const opfsPath = (designId: string, kind: DesignKind, file: string) => `designs/${designId}/${kind}/${file}`;
export function parseKey(key: string): { designId: string; kind: DesignKind | "meta"; id: string } | null;
```
- `designId` فقط uuid (`/^[0-9a-f-]{36}$/`) است؛ `id` می‌تواند `/` داشته باشد (مثل `jobId/12`).
- `parseKey` برای هر کلید ناشناخته `null` می‌دهد (janitor چنین کلیدی را **دست نمی‌زند** ولی گزارش می‌کند). `isGlobalKey(key)` کلیدهای `meta/<name>` را می‌شناسد؛ janitor آن‌ها را «ناشناخته» نمی‌شمارد و حذف هم نمی‌کند.

**تست:** رفت‌وبرگشت `designKey` → `parseKey`؛ `designId` غیر uuid پرتاب می‌کند؛ `parseKey("REACT_QUERY_OFFLINE_CACHE")` → null؛ `metaKey` → `kind: "meta"`.

## P2-03 · `LocalStore`: تنها لایه‌ی دسترسی
**فایل جدید:** `storage/local-store.ts`. هیچ کد دیگری `studioStore` یا `idb-keyval` را مستقیم صدا نمی‌زند (قاعده‌ی ۷ guardrail). امضا:

```ts
export interface DesignMeta { designId: string; lastOpenedAt: number; /** ms epoch; null when unknown */ expireAt: number | null }

export const localStore = {
  put: (designId, kind, id, value): Promise<void>,
  putMany: (designId, entries: { kind; id; value }[]): Promise<void>,   // یک تراکنش، فقط یک طرح
  get: <T>(designId, kind, id): Promise<T | undefined>,
  list: (designId, kind?): Promise<string[]>,                           // کلیدهای کامل
  remove: (designId, kind, id): Promise<void>,
  touch: (designId, patch: { expireAt?: number | null }): Promise<void>, // lastOpenedAt = Date.now()
  readMeta: (designId): Promise<DesignMeta | undefined>,
  allDesignIds: (): Promise<string[]>,
  purgeDesign: (designId): Promise<void>,   // کلیدهای design/<id>/ + پوشه‌ی OPFS designs/<id>
  purgeAll: (): Promise<void>,              // deleteDatabase + OPFS designs/
  putGlobal: (name: "benchmark", value: unknown): Promise<void>,   // کلید `meta/<name>`
  getGlobal: <T>(name: "benchmark"): Promise<T | undefined>,
};
```
- `purgeDesign` ابتدا IndexedDB را پاک می‌کند، بعد OPFS (`navigator.storage.getDirectory()` → `designs` → `removeEntry(designId, { recursive: true })`؛ `NotFoundError` نادیده). خطای OPFS (مثلاً مرورگر بدون OPFS) پرتاب نمی‌شود.
- فایل‌های OPFS در این لایه مدیریت می‌شوند: `storage/opfs.ts` با `writeStream(designId, kind, file): Promise<FileSystemWritableLike>` و `readFile(...)`، `removeFile(...)`، `listDesignFiles(designId)`. (مصرف‌کننده‌ی اصلی فاز ۴ب است؛ اینجا فقط تابع‌های حذف و فهرست لازم‌اند.)

**تست:** نوشتن در دو طرح و `purgeDesign("a")` فقط کلیدهای `a` را می‌برد؛ `touch` رکورد meta را می‌سازد/به‌روز می‌کند و `expireAt` قبلی را با `undefined` پاک نمی‌کند؛ `purgeAll` همه چیز را می‌برد.

## P2-04 · برنامه‌ی پاک‌سازی (تابع خالص)
**فایل جدید:** `storage/sweep-plan.ts`. بدون I/O: ورودی داده، خروجی فهرست حذف.

```ts
export interface SweepInput {
  now: number;
  /** All IndexedDB keys. */
  keys: readonly string[];
  metas: Readonly<Record<string, DesignMeta>>;
  /** From the job records: status and last activity. */
  jobs: readonly { designId: string; jobId: string; status: JobStatus; updatedAt: number }[];
  /** Finished outputs and when they were made. */
  outputs: readonly { designId: string; jobId: string; createdAt: number; downloaded: boolean }[];
  /** Designs whose draft has not reached the server. */
  unsyncedDrafts: ReadonlySet<string>;
  /** The designs the server listed. `null` when the list is partial or failed: absence then proves nothing. */
  serverDesigns: ReadonlySet<string> | null;
  /** When that list was read; a design opened after it is never judged by it. */
  serverListAt: number;
  /** Designs with an export running now, in this tab or another (from `navigator.locks.query()`). */
  lockedDesigns: ReadonlySet<string>;
  /** Files in OPFS, `designs/<id>/<kind>/<file>`. */
  opfsFiles: readonly string[];
  underPressure: boolean;
}
export interface SweepPlan { keys: string[]; opfsFiles: string[]; designs: string[]; pressureSteps: { keys: string[]; opfsFiles: string[] }[]; unknownKeys: string[] }
export const planSweep = (input: SweepInput): SweepPlan;
```

قواعد، به ترتیب؛ **هر طرحی در `lockedDesigns` هیچ‌چیزش حذف نمی‌شود** (مگر قاعده‌ی ۱ وقتی انقضا گذشته: قفل هم رها می‌شود چون طرح دیگر باز نمی‌شود):
1. **طرح منقضی:** `metas[id].expireAt !== null && expireAt <= now` → `designs` (همه‌ی کلیدهای `design/<id>/` و پوشه‌ی OPFS)، حتی با پیش‌نویس sync‌نشده (طرح دیگر روی سرور وجود ندارد و کاربر نمی‌تواند بازش کند).
2. **طرح غایب:** `serverDesigns !== null` و `id ∉ serverDesigns` و `metas[id].lastOpenedAt < serverListAt` → `designs`.
3. **خروجی ۲۴ ساعته:** `outputs` با `createdAt + 24h <= now` → رکورد `export-output` و فایل OPFS.
4. **قطعه‌های job تمام‌شده:** `export-chunk` برای jobهای `done`، `cancelled`، `expired` → حذف (علاوه بر حذف خودکار پس از mux).
5. **job رهاشده:** وضعیت غیر `running` و `updatedAt + 7d <= now` → job، قطعه‌ها، snapshot و manifest آن.
6. **نسخه‌ی قدیمی:** برای `thumbnail` و `waveform` (شناسه‌ی `<revision>`)، همه به‌جز بیشترین revision هر طرح.
7. **رکورد ناقص:** `export-chunk` بدون manifest آن job؛ فایل OPFS بدون رکورد `export-output`؛ رکورد `export-output` بدون فایل OPFS.
8. **کلید ناشناخته:** در `unknownKeys` برمی‌گردد و حذف **نمی‌شود**.
9. **فشار فضا** (`underPressure`): `pressureSteps` به ترتیب: `proxy`، `thumbnail`، `waveform`، خروجی‌های `downloaded: true`. این‌ها در `keys` اصلی نیستند؛ اجراکننده بعد از هر گام `storage.estimate()` را می‌خواند و وقتی مصرف زیر ۷۰٪ شد می‌ایستد. هرگز: job در حال اجرا، `draft` طرح زنده با `unsyncedDrafts`، خروجی دانلودنشده‌ی زیر ۲۴ ساعت.

**تست‌ها (`_tests/sweep-plan.spec.ts`)، هر قاعده یک تست و این موارد حتماً:**
- طرح منقضی با پیش‌نویس sync‌نشده حذف می‌شود؛ طرح زنده با همان پیش‌نویس نه.
- `serverDesigns = null` هرگز قاعده‌ی ۲ را اجرا نمی‌کند؛ طرحی که پس از `serverListAt` باز شده حذف نمی‌شود.
- طرح قفل‌شده هیچ‌چیزش نمی‌رود، حتی job ۸ روزه.
- خروجی دقیقاً در ۲۴ ساعت مرز: `createdAt + 24h - 1` می‌ماند، `+ 0` می‌رود.
- `planSweep` دوبار روی همان ورودی همان خروجی را می‌دهد (idempotent) و ورودی را تغییر نمی‌دهد.
- کلید `REACT_QUERY_OFFLINE_CACHE` یا `file-manager:completion:x` در `unknownKeys` است نه `keys`.
- در `underPressure`، خروجی دانلودنشده‌ی زیر ۲۴ ساعت در هیچ گامی نیست.

## P2-05 · اجراکننده و محرک‌ها
**فایل جدید:** `storage/janitor.ts`:
```ts
export interface SweepContext { serverDesigns: ReadonlySet<string> | null; serverListAt: number }
export async function runSweep(context: SweepContext): Promise<SweepReport>;
export const purgeDesign = (designId: string): Promise<void>; // = localStore.purgeDesign
```
- **قفل:** `navigator.locks.request("storage-janitor", { ifAvailable: true }, run)`؛ اگر قفل دست دیگری بود، بی‌صدا برمی‌گردد.
- **ورودی:** `lockedDesigns` از `navigator.locks.query()` (نام‌هایی که با `export:` شروع می‌شوند)؛ `underPressure` از `navigator.storage.estimate()` (`usage / quota > 0.8`).
- **اجرا:** حذف در دسته‌های ۵۰ کلیدی؛ بین دسته‌ها `await yieldToMain()` (`scheduler.yield?.()` وگرنه `setTimeout(0)`)؛ خطای هر مورد catch و شمرده می‌شود و بقیه ادامه می‌دهند؛ **هرگز throw نمی‌کند**.
- **dev:** گزارش با `console.debug` (`import.meta.env.DEV`).

**محرک‌ها (فقط این‌ها):**
۱. `hooks/use-storage-sweep.ts` (≤۳۰ خط) در `components/studio-v2-home.tsx`: وقتی فهرست طرح‌ها لود شد، `requestIdleCallback` (fallback `setTimeout 2000`) → `runSweep`. `serverDesigns` فقط وقتی `!hasNextPage` و هیچ خطایی نیست مجموعه است، وگرنه `null`. قبل از sweep، `expire_at` هر طرح فهرست با `localStore.touch` در meta ثبت می‌شود (فقط اگر عوض شده).
۲. `hooks/use-design-actions.ts` → `remove.onSuccess`: `void purgeDesign(uuid)`.
۳. باز شدن ادیتور: `use-design-document.ts` یک `useEffect` که `localStore.touch(design.uuid, { expireAt })` را با `Date.parse(design.expire_at)` صدا می‌زند (اگر `expire_at` نبود، `undefined`).
۴. خروج از حساب: در `features/auth/services/session-manager.ts` جایی که پاک‌سازی محلی هنگام sign-out انجام می‌شود را پیدا کن (`grep -n "signOut\|clear" session-manager.ts`) و `void localStore.purgeAll()` اضافه کن. **`cleanup-offline-support.ts` نه:** آن فقط در شروع اپ، داده‌ی قدیمی PWA را پاک می‌کند.

**تست Playwright:** (الف) mock فهرست با دو طرح؛ در IndexedDB (با `page.evaluate`) داده‌ی یک طرح سوم (غایب از فهرست) و یک طرح منقضی بنویس؛ صفحه‌ی studio را باز کن؛ با `expect.poll` ببین هر دو پاک شدند و داده‌ی دو طرح موجود ماند. (ب) حذف یک طرح از UI داده‌ی محلی‌اش را فوراً می‌برد. (پ) فهرست با `has_next: true`: طرح غایب حذف **نمی‌شود**، طرح منقضی می‌شود. (ت) sign-out همه‌ی `perpix-studio` را می‌برد.

## P2-06 · پیش‌نویس ذخیره‌نشده
**فایل جدید:** `storage/draft.ts`: `saveDraft(designId, { revision, document, savedAt })`، `loadDraft(designId)`، `clearDraft(designId)` روی `localStore` با `kind: "draft"` و `id: "current"`.

**ویرایش `hooks/use-design-autosave.ts`:**
- در `change(document)`: `void saveDraft(uuid, { revision: revisionRef.current, document, savedAt: Date.now() })` (بدون await؛ خطایش نادیده).
- بعد از ذخیره‌ی موفق و **وقتی `pending.current` خالی است**: `void clearDraft(uuid)`.
- پیش‌نویس همیشه آخرین سند را دارد؛ هر `change` جدید آن را جایگزین می‌کند.

**ویرایش بازکردن طرح (`hooks/use-design-document.ts` و `design-page.tsx`):**
- `DesignPage` پیش از رندر `DesignEditor`، `loadDraft(uuid)` را (یک بار، با `useQuery` یا `useEffect`) می‌خواند.
- اگر `draft.revision === design.revision`: سند پیش‌نویس به‌عنوان سند اولیه استفاده می‌شود و بلافاصله `change(document)` صدا زده می‌شود (ذخیره‌ی بعدی خودکار).
- اگر `draft.revision < design.revision` (جای دیگر ذخیره شده): پیش‌نویس به کلید `draft/conflict-<savedAt>` منتقل می‌شود (UI ندارد؛ با طرح پاک می‌شود).
- بدون پیش‌نویس: رفتار فعلی.

**تست Playwright:** `PUT` را abort کن (نمونه‌ی موجود «a save that fails says so and can be retried»)، آیکن اضافه کن، وضعیت «خطا»؛ **reload**؛ آیکن هنوز روی بوم است و بعد از اینکه `PUT` درست شد ذخیره می‌شود و `draft/current` از IndexedDB پاک است.

## P2-07 · دفتر منابع و تست نشت
**فایل جدید:** `services/resource-ledger.ts`:
```ts
export type LedgerKind = "worker" | "object-url" | "bitmap" | "video-frame" | "audio-context" | "opfs-handle" | "web-lock";
export const ledger: { open: (kind: LedgerKind) => () => void; counts: () => Record<LedgerKind, number> };
```
- در production همه چیز no-op است (`open` همان تابع بی‌اثر را برمی‌گرداند)؛ در dev شمارنده‌ها و `window.__studioLedger = ledger`.
- وصل‌کردن: `services/video-exporter.ts` و `services/frame-renderer.ts` هنگام ساخت worker `const release = ledger.open("worker")` و در `dispose`/`finally` `release()`؛ `hooks/use-video-export.ts` برای `URL.createObjectURL`.
- هر منبع تازه‌ای که در فازهای بعد اضافه می‌شود همین‌جا ثبت می‌شود (checklist PR).

**تست Playwright (`_tests/studio-v2-leaks.spec.ts`):** (۱) ۱۰ بار طرح را باز کن، یک متن اضافه کن، export را شروع و لغو کن، برگرد به فهرست؛ در پایان `window.__studioLedger.counts()` همه صفر. (۲) رشد heap: با `page.context().newCDPSession(page)` و `HeapProfiler.collectGarbage` قبل و بعد از ۱۰ دور، `performance.memory.usedJSHeapSize` (فقط chromium) کمتر از ۵MB رشد کند. (۳) تعداد workerها: `page.workers().length` پس از بازگشت به فهرست صفر است.

## P2-08 · (مسدود، نیازمند تصمیم محصول) شیء تصویر و asset
**اجرا نکن تا کاربر یکی از دو گزینه را انتخاب کند:**
- **گزینه‌ی ۱ (پیشنهاد):** بایت تصویر روی سرور (فایل‌منیجر موجود)، سند فقط `fileUuid` نگه می‌دارد؛ OPFS کش محلی `assets/<fileUuid>` با ارجاع `refs` و قاعده‌ی «بی‌مرجع = پاک» (`sweep-plan` قاعده‌ی ۱۰ اضافه می‌شود).
- **گزینه‌ی ۲:** فقط محلی (OPFS)؛ با تعویض دستگاه گم می‌شود. غیرقابل‌قبول مگر محصول بپذیرد.

بعد از انتخاب: `objects/image/` (اسکیما با `fileUuid`، painter، `ImageBitmap` تا سقف ۲۰۴۸px با `createImageBitmap(blob, { resizeWidth })`)، `workers/asset.worker.ts` (دیکود، `crypto.subtle.digest("SHA-256")`)، و **اولین کش واقعی → اینجا `lru-cache` ⚠ نیاز به تأیید نصب.** هر `ImageBitmap` در `ledger` ثبت و در `finally` `close()` می‌شود.

## P2-09 · پایان فاز ۲
- [ ] specهای تازه (`storage`، `keys`، `sweep-plan`) و Playwright (sweep، پیش‌نویس، نشت) سبز؛ ۳۳+ تست قبلی سبز.
- [ ] هر نوع داده‌ی تازه یک ردیف در جدول قواعد `sweep-plan` و تست دارد (قاعده‌ی ۷ guardrail).
- [ ] `STUDIO_V2_PERFORMANCE.md` بخش ۱۲ با «تصمیم: پیش‌نویس طرح منقضی هم پاک می‌شود» به‌روز.
- [ ] `REFACTOR_STATUS.md`، `graphify update .`.

---

# فاز ۳ — رندر مشترک: اندازه‌گیری، بعد لایه‌ی ثابت

**اصل:** پیچیدگی فقط با عدد. آیکن در ادیتور با Konva `Path` و در export با `Path2D` کشیده می‌شود (هم‌داده، دو مسیر)، و متن از قبل با همان `textPainter` در هر دو است؛ پس هم‌شکلی بیشتر ساخته شده است. این فاز آن را تست می‌کند و فقط در صورت نیاز سریع‌ترش می‌کند.

## P3-01 · بنچمارک رندر (بدون شرط شکست)
**فایل جدید:** `_tests/render-benchmark.spec.ts` (مرورگر؛ `loadPainterResources()` را import کن). برای `N ∈ {10, 50, 200}` شیء (نیمی متن فارسی، نیمی آیکن) و اندازه‌ی `1080×1920` و `3840×2160`، ۱۲۰ فریم با `paintDocument` روی `OffscreenCanvas` بکش و p50 و p95 میلی‌ثانیه‌ی هر فریم را `test.info().annotations` و `console.log` کن؛ assert فقط «هر فریم کمتر از ۵۰۰ms» تا flaky نشود.
**گیت G3:** اگر p95 در ۴K با ۵۰ شیء بیشتر از **۶.۵ms** بود → P3-02 اجرا شود؛ وگرنه P3-02 و P3-03 رد می‌شوند و در `REFACTOR_STATUS.md` با عدد ثبت می‌شود («لازم نشد: p95 = …ms»).

## P3-02 · لایه‌ی ثابت (فقط اگر G3)
**فایل جدید:** `renderer/document-painter.ts`:
```ts
export interface DocumentPainter { paint: (painter: Painter, time: number) => void; dispose: () => void }
export function createDocumentPainter(document: DesignDocument, size: { width: number; height: number }, options: { scale: number }): DocumentPainter;
```
- `boundaries = boundariesOf(document.objects, document.duration)` یک بار؛ برای هر فریم `bandAt`.
- در هر band: اشیای قابل‌دیدن به ترتیب z؛ **پیشوند ثابت** = اشیای ابتدایی بدون `hasAnimation`، تا اولین شیء متحرک. اگر پیشوند ≥ ۲ شیء داشت: یک `OffscreenCanvas` به اندازه‌ی `size × scale` (گرد، همان ابعاد export) شامل کاغذ و پیشوند ساخته و **در کش دو-خانه‌ای دستی** نگه داشته می‌شود (band فعلی و قبلی؛ بدون پکیج).
- `paint`: `save(); setTransform(1,0,0,1,0,0); drawImage(cache, 0, 0); restore();` سپس بقیه‌ی اشیا (متحرک و بعد از آن‌ها) با مسیر P1-05.
- `dispose()` کش را آزاد می‌کند (`width = 0`)؛ در `ledger` ثبت نشود (canvas آفسکرین است) ولی در `finally` کار export صدا زده شود.
- ایزوله: فقط `model/` و `objects/painters` import کند.

**تست (مرورگر):** برای سندی با ۴ شیء ثابت و ۱ متحرک، در ۱۰ زمان مختلف خروجی `createDocumentPainter(...).paint` با `paintDocument` مستقیم **بایت‌به‌بایت** یکی است (`getImageData` مساوی)؛ در پخش پشت‌سرهم `OffscreenCanvas` جدید فقط وقتی band عوض می‌شود ساخته می‌شود (شمارنده‌ی تست از `ledger` یا spy)؛ `dispose` بعد از آن `paint` را خطا نمی‌دهد ولی کش را بازسازی می‌کند.

## P3-03 · جایگزینی (فقط اگر G3)
`workers/export-video.ts` (و بعداً کار قطعه، P4ب-۹): `paintDocument(...)` → `painter.paint(context, time)` با `createDocumentPainter(document, size, { scale: plan.scale })`؛ `dispose()` در `finally`. `workers/render-frame.ts` همان‌طور (یک فریم، بدون سود کش؛ همان `paintDocument` می‌ماند).
**Playwright:** تست export موجود سبز؛ بنچمارک P3-01 دوباره، عدد جدید در گزارش.

## P3-04 · هم‌شکلی ادیتور و رندر
**فایل جدید:** `_tests/render-parity.spec.ts` (مرورگر، با `page.goto("/")` و import از `/src/...`): دو `OffscreenCanvas` ۲۰۰×۲۰۰ بساز. روی اولی `paintDocument` با یک آیکن (`iconPainter`) و روی دومی همان‌چیزی که `Path` در `icon-object.tsx` می‌کشد: `scale(width/ICON_VIEWBOX, height/ICON_VIEWBOX)` و `fill(new Path2D(loadedIconCatalog().path(name)))` با همان رنگ. میانگین اختلاف کانال‌ها < ۲ از ۲۵۵ و هیچ پیکسل با اختلاف > ۶۴. متن با `textPainter` مشترک است و تست لازم ندارد. اگر اختلاف از حد گذشت، خطا در `icon-object.tsx` (scale یا offset) است، نه در تست.

---

# فاز ۴الف — spike روی گوشی واقعی (بدون این، ۴ب شروع نمی‌شود)

**چرا:** تصمیم‌های زیر فقط با عدد روی گوشی درست می‌شوند و هیچ‌کس نمی‌تواند از روی کد حدس بزند: پایداری `description` بین دو session، تعداد encoder هم‌زمان، سرعت 4K، رفتار تب پنهان.
**این فاز را فقط انسان با گوشی واقعی اجرا می‌کند.** agent نمی‌تواند و نباید عدد را حدس بزند.

## P4a-01 · صفحه‌ی spike (فقط dev)
**فایل جدید:** `components/export-spike.tsx` و route فقط وقتی `import.meta.env.DEV` (مسیر `/studio-v2/_spike` در `app/router`؛ الگو از route‌های موجود). صفحه دکمه‌ی «اجرا» دارد و نتیجه را به‌صورت جدول و یک JSON قابل‌کپی نشان می‌دهد. گوشی از شبکه‌ی محلی سرور dev را باز می‌کند (`pnpm dev -- --host`؛ پورت ۵۱۷۳ ثابت می‌ماند؛ بعد از spike دوباره `localhost` استریکت).

آزمایش‌ها (هر کدام تابع جدا در `export/spike/*.ts`، همه با `try/catch` و گزارش خطا، هیچ‌کدام کل صفحه را نمی‌شکند):
1. **پشتیبانی:** برای هر ردیف `TIERS` (P4b-02) و هر codec: `VideoEncoder.isConfigSupported` با `hardwareAcceleration: "prefer-hardware"` و `"no-preference"`، و `navigator.mediaCapabilities.encodingInfo({type:"record", video:{contentType, width, height, bitrate, framerate}})`.
2. **سرعت:** ۱۲۰ فریم از صحنه‌ی مرجع (۴ متن فارسی، ۴ آیکن، یک متحرک) با `paintDocument` در worker و encode با بهترین config شدنی، برای 1080p30، 1080p60، 4K30، 4K60؛ fps واقعی و `performance.memory` (اگر هست).
3. **هم‌زمانی:** ۱، ۲ و ۳ worker هم‌زمان هرکدام یک `VideoEncoder` با config یکسان؛ کدام `configure` یا `encode` شکست خورد.
4. **پایداری `description`:** همان قطعه‌ی ۲ ثانیه‌ای دو بار encode (الف: دو worker هم‌زمان، ب: بعد از reload صفحه). بایت‌های `decoderConfig.description` را مقایسه و هش هر دو را گزارش بده. سپس packetهای قطعه‌ی A (جلسه‌ی ۱) و B (جلسه‌ی ۲) را با mediabunny در یک MP4 mux کن و در `<video>` پخش کن؛ نتیجه (پخش شد یا نه، و تصویر قطعه‌ی B درست است یا سبز/خراب) را گزارش بده.
5. **OPFS:** نوشتن ۱۰۰MB با `createSyncAccessHandle` در worker (MB/s)؛ `createWritable` در thread اصلی هست یا نه؛ mux نهایی با `fastStart: false` روی `StreamTarget` که در `handle.write(data, { at: position })` می‌نویسد و صحت فایل (پخش در `<video>`).
6. **IndexedDB:** نوشتن یک ArrayBuffer ۸MB با `studioStore` (relaxed) و خواندنش؛ زمان هر دو.
7. **تب پنهان:** export 4K شروع می‌شود؛ کاربر تب را ۶۰ ثانیه پنهان می‌کند (یا قفل صفحه)؛ شمارنده‌ی فریم قبل و بعد؛ و اینکه Wake Lock فعال بود یا نه.

## P4a-02 · اجرا و ثبت
اجرا روی: (الف) اندروید میان‌رده با Chrome، (ب) اندروید ضعیف، (پ) iPhone جدید با Safari، (ت) iPhone قدیمی‌تر (iOS ≥ ۱۶.۴)، (ث) دسکتاپ Chrome. نتیجه‌ی هر دستگاه در `docs/agent-guides/STUDIO_V2_SPIKE_RESULTS.md` با جدول (دستگاه، مرورگر و نسخه، هر آزمایش، عدد خام JSON در پیوست).

## P4a-03 · گیت‌ها (تصمیم از روی عدد، در همان فایل نتیجه ثبت شود)
| گیت | سؤال | اگر … آنگاه |
|---|---|---|
| G4-1الف | `description` بین دو **worker هم‌زمان** یکی است و mux قطعه‌های دو worker درست پخش می‌شود؟ | بله → چند worker آزاد. **خیر** → `maxWorkers = 1` برای همه‌ی دستگاه‌ها (`export/pool.ts`) |
| G4-1ب | همین بین دو **session** (بعد از reload)؟ | بله → ادامه بی‌قید. **خیر** → با ادامه‌ی بعد از reload، اگر `description` قطعه‌ی تازه با manifest فرق داشت، همه‌ی قطعه‌ها از اول ساخته می‌شوند (`ExportConfigMismatch`، P4b-09 و P4b-11). در این حالت «ادامه» عملاً فقط وقتی کار می‌کند که encoder همان config را دوباره بدهد؛ این به کاربر هم گفته شود |
| G4-2 | بیشترین encoder هم‌زمان؟ | `maxWorkers` هر کلاس دستگاه (موبایل/دسکتاپ) در `export/pool.ts` از همین‌جا؛ پیش‌فرض ۱ |
| G4-3 | 4K60 با چه سرعتی؟ | جدول `TIERS` پیش‌فرض‌های «پنهان» را از همین‌جا می‌گیرد؛ اگر روی هیچ گوشی هدف ≥ ۰.۱× نبود، 4K60 فقط روی دسکتاپ پیشنهاد شود |
| G4-4 | mux با `fastStart:false` روی sync handle درست پخش می‌شود؟ | بله → MP4 استاندارد. نه → `fastStart: "fragmented"` (و در این صورت ثبت شود که شبکه‌های اجتماعی ممکن است رد کنند) |
| G4-5 | تب پنهان پیشرفت می‌کند؟ | نه (عادی روی iOS) → UI هنگام شروع می‌گوید «تب را باز نگه دارید» |

---

# فاز ۴ب — export پس‌زمینه‌ای و قابل ادامه

**پیش‌نیاز:** فاز ۱ و ۲ (سند `fps`دار، `localStore`، janitor) و نتیجه‌ی spike (۴الف). **پکیج جدید ندارد.**
**اصل‌ها (تفاوت با سند معماری، با دلیل):**
- **«قطعه کامل است» = وجود رکورد آن قطعه.** هر قطعه یک رکورد IndexedDB است؛ نوشتن یک رکورد اتمیک است، پس لازم نیست manifest هر بار با قطعه در یک تراکنش به‌روز شود. manifest بعد از ساخت job تغییر نمی‌کند (جز `status`، `decoderConfig`، `attempts`)، و یک نویسنده دارد (Web Lock). نتیجه: بدون race و ساده‌تر.
- **MP4 نهایی استاندارد (`fastStart: false`)** است، نه fragmented، مگر G4-4 چیز دیگری بگوید. قطعه‌ها packet خام‌اند نه MP4.
- **سرعت = (fps رندر در آن اندازه) ÷ (fps ویدیو)** (برابر زمان واقعی)، نه فرمول بخش ۷ب سند معماری که یک ضریب `30/fps` اضافه دارد.

## P4b-01 · نوع‌ها
**فایل جدید:** `export/types.ts`:
```ts
export type TierId = "4k60" | "4k30" | "1440p60" | "1080p60" | "1080p30" | "720p30";
export interface Tier { id: TierId; /** The most pixels a frame may have: 3840×2160 for 4K. */ pixels: number; fps: 30 | 60 }
export type CodecFamily = "hevc" | "avc" | "av1" | "vp9";
export interface Codec { family: CodecFamily; /** WebCodecs string, e.g. avc1.64002A */ string: string; container: "mp4" | "webm" }
export interface Offer {
  tier: Tier; width: number; height: number; fps: 30 | 60; codec: Codec; bitrate: number;
  hardware: boolean;
  state: "recommended" | "slow" | "very-slow" | "disabled" | "hidden";
  /** Seconds the export is expected to take; null if there is no benchmark yet. */
  estimateSeconds: number | null;
  reason?: { kind: "storage"; neededBytes: number };
}
```
`TIERS`: `4k60` (3840×2160=8294400 px، 60)، `4k30` (8294400، 30)، `1440p60` (3686400، 60)، `1080p60` (2073600، 60)، `1080p30` (2073600، 30)، `720p30` (921600، 30).

## P4b-02 · اندازه، codec و بیت‌ریت (توابع خالص)
**فایل جدید:** `export/tiers.ts`.

۱. `tierSize(design: {width,height}, tier): {width,height}`: اگر `design.width*design.height <= tier.pixels` همان اندازه‌ی طرح (هرگز بزرگ‌تر نمی‌کند)؛ وگرنه ضریب `k = sqrt(tier.pixels / (w*h))` و ابعاد `even(w*k)`، `even(h*k)` (`even = max(2, 2*floor(v/2))`). **سقف ضلع برای H.264: ۴۰۹۶**؛ اگر بیشتر شد دوباره با `k` کوچک‌تر.
۲. `levelFor` برای هر خانواده، **کوچک‌ترین level که هر دو شرط را دارد** (`mbs = ceil(w/16)*ceil(h/16)`، `rate = mbs * fps`):
   - AVC (`avc1.6400<LL>`، پروفایل High): `1F` (۳.۱: MBPS 108000, FS 3600)، `28` (۴.۰: 245760, 8192)، `2A` (۴.۲: 522240, 8704)، `32` (۵.۰: 589824, 22080)، `33` (۵.۱: 983040, 36864)، `34` (۵.۲: 2073600, 36864).
   - HEVC (`hvc1.1.6.L<N>.B0`، Main): `93` (۳.۱: luma rate 33,177,600)، `123` (۴.۱: 133,693,440)، `150` (۵.۰: 267,386,880)، `153` (۵.۱: 534,773,760)؛ شرط: `w*h*fps <= rate` و `w*h <= 8,912,896`.
   - AV1 (`av01.0.<LL>M.08`): `LL` = ۰۸ (۴.۰)، ۰۹ (۴.۱)، ۱۲ (۵.۰: 267,386,880)، ۱۳ (۵.۱: 534,773,760)؛ **4K60 سطح ۵.۱ = `13` است** (سند معماری `12` نوشته که فقط تا 4K30 است).
   - VP9 (`vp09.00.<LL>.08`): `31`، `40`، `41`، `50`، `51`.
۳. `bitrateFor(codec, width, height, fps)`: `bpp = { avc: 0.09, hevc: 0.055, av1: 0.045, vp9: 0.07 }[family]` برای ≥ 8,294,400 پیکسل؛ برای کمتر `× 1.6`؛ `Math.round(width*height*fps*bpp)`. (1080p30 AVC ≈ ۸.۹ Mbps، 4K60 AVC ≈ ۴۵ Mbps؛ بعد از spike تنظیم شود.)
۴. `codecCandidates(tier)`: ترتیب ترجیح: HEVC (mp4)، AVC (mp4)، AV1 (mp4)، VP9 (webm).

**تست‌ها (`_tests/tiers.spec.ts`):** `tierSize({1080,1350}, 1080p30)` → همان؛ `tierSize({4000,3000}, 4k30)` → زوج و `w*h ≤ 8294400`؛ 9:16 در `4k60` → `2160×3840` (ضلع ۳۸۴۰ ≤ ۴۰۹۶)؛ طرح 5000×5000 در H.264 → ضلع ≤ ۴۰۹۶؛ `levelFor`: AVC 1080p30 → `28`؛ 1080p60 → `2A`؛ 4K30 → `33`؛ 4K60 → `34`؛ 720p30 → `1F`؛ HEVC 4K60 → `153`؛ AV1 4K60 → `13`؛ `bitrateFor` AVC 4K60 بین ۴۰ و ۵۰ Mbps.

## P4b-03 · پروفایل دستگاه
**فایل جدید:** `export/device-profile.ts`:
```ts
export interface DeviceProfile {
  deviceMemory: number;            // navigator.deviceMemory ?? 4
  cores: number;                   // hardwareConcurrency ?? 2
  mobile: boolean;                 // userAgentData?.mobile ?? matchMedia("(pointer: coarse)").matches
  gpuMaxTexture: number | null;    // WebGPU adapter.limits.maxTextureDimension2D
  encoders: { tierId: TierId; codec: Codec; hardware: boolean; powerEfficient: boolean | null }[]; // فقط شدنی‌ها
  storage: { quota: number; usage: number } | null;
  persisted: boolean | null;
}
export async function probeDevice(designSize: { width: number; height: number }): Promise<DeviceProfile>;
```
- برای هر `Tier × codecCandidates` با اندازه‌ی `tierSize(designSize, tier)`: `isConfigSupported({ codec, width, height, bitrate, framerate: fps, hardwareAcceleration: "prefer-hardware", latencyMode: "quality", ...(avc ? { avc: { format: "avc" } } : hevc ? { hevc: { format: "hevc" } } : {}) })`. اگر `supported` نبود، یک بار با `"no-preference"` → `hardware: false`.
- `mediaCapabilities.encodingInfo` فقط برای `powerEfficient` (سیگنال کمکی؛ اگر API نبود `null`).
- هر feature detection جدا و با `try/catch`؛ نبودن یک API هیچ‌گاه پروفایل را رد نمی‌کند.
- **هیچ تصمیمی بر پایه‌ی user agent یا نام دستگاه.** (`userAgentData.mobile` فقط پیش‌فرض محافظه‌کارانه است.)
- پروفایل به طرح بسته نیست و ارزان است: نتیجه در **حافظه‌ی ماژول** (یک بار در هر بار باز شدن تب) نگه داشته می‌شود. فقط بنچمارک (P4b-05) در IndexedDB می‌ماند.

**تست (مرورگر):** `probeDevice({1080,1350})` هر ردیف ساختارش درست؛ با `navigator.deviceMemory` حذف‌شده (override با `Object.defineProperty` پیش از import) مقدار ۴ می‌شود؛ شکست `isConfigSupported` (پرتاب خطا) یک ردیف را حذف می‌کند و بقیه می‌مانند.

## P4b-04 · فهرست پیشنهادها (تابع خالص)
**فایل جدید:** `export/offers.ts`: `buildOffers(input): Offer[]` با
```ts
interface OffersInput {
  design: { width: number; height: number; duration: number; fps: 24 | 30 | 60; hasMotion: boolean };
  profile: DeviceProfile;
  /** Frames per second of the reference scene at 1080p, from the benchmark; null if none. */
  benchmarkFps: number | null;
  /** How many chunks render at once on this device (P4b-12). */
  workers: number;
}
```
- برای هر `Tier` و بهترین codec شدنی (به ترتیب `codecCandidates`، اولویت `hardware: true`): `Offer`.
- `speedX = (benchmarkFps * (2_073_600 / (width*height)) * parallelFactor) / tier.fps` که `parallelFactor = 1 + 0.7 * (workers - 1)`؛ `estimateSeconds = duration / speedX`؛ بدون بنچمارک: `null` و `state` فقط از شدنی‌بودن و فضا.
- `state` طبق جدول: `hidden` اگر شدنی نیست؛ `disabled` با `reason.storage` اگر `estimate().quota - usage < neededBytes * 2.2` (`neededBytes = bitrate/8 * duration`)؛ `recommended` اگر سخت‌افزاری و `speedX >= 0.5`؛ `slow` اگر `0.1 <= speedX < 0.5` یا نرم‌افزاری؛ `very-slow` اگر `speedX < 0.1`.
- **انتخاب پیش‌فرض** (`defaultOffer`): بالاترین `recommended` که `tier.fps <= design.fps` یا `hasMotion` و **اندازه‌اش از طرح بزرگ‌تر نباشد**؛ وگرنه اولین `slow`؛ طرح بدون حرکت (`!hasMotion`) فقط تا `30fps`.
- `hasMotion` = `document.objects.some(hasAnimation)`.

**تست‌ها (`_tests/offers.spec.ts`، همه با `DeviceProfile` ساختگی):**
- دستگاهی که فقط ۷۲۰p30 را می‌تواند: بقیه `hidden`.
- `benchmarkFps = 60`، `workers = 1`: 1080p30 → `speedX = 2` → `recommended`؛ 4K60 → `(60 * 0.25) / 60 = 0.25` → `slow`.
- `benchmarkFps = 3`: 4K60 → `speedX = 0.0125` → `very-slow` (نه hidden).
- فضای ۱۰MB: همه `disabled` با `neededBytes`.
- طرح 1080×1350 بدون حرکت: پیش‌فرض 1080p30 است نه 4K60 و نه 1080p60.
- طرح 4K در دستگاه نرم‌افزاری: `slow` با `hardware: false`.
- بدون بنچمارک: `estimateSeconds === null` و حداقل یکی `recommended` اگر سخت‌افزاری شدنی است.

## P4b-05 · بنچمارک
**فایل جدید:** `workers/benchmark.worker.ts` و `export/benchmark.ts`.
- **ریز-بنچمارک دستگاه:** ۶۰ فریم صحنه‌ی مرجع ثابت (در `export/reference-document.ts`: سند ساختگی با ۴ متن، ۴ آیکن، یک انیمیشن fade) در 1080p، با بهترین encoder سخت‌افزاری، `fps` واقعی. نتیجه با `localStore.putGlobal("benchmark", …)` ذخیره می‌شود (کلید `meta/benchmark`؛ تنها استثنای namespace طرح، چون به دستگاه تعلق دارد). ساختار `{ fps, at, deviceMemory, browser }` که `browser` = `navigator.userAgentData?.brands` یا `navigator.userAgent` (فقط برای باطل‌کردن کش). باطل می‌شود: ≥ ۳۰ روز، یا `deviceMemory` یا `browser` عوض شده.
- **بنچمارک طرح:** ۱ ثانیه از **سنگین‌ترین بازه‌ی طرح** (بازه‌ی `boundaries` با بیشترین شیء هم‌زمان) در tier انتخاب‌شده، رندر و encode و دور ریخته؛ نتیجه `speedX` را اصلاح می‌کند. وقتی دیالوگ باز می‌شود در پس‌زمینه شروع می‌شود و فهرست پیشنهادها با رسیدنش به‌روز می‌شود.

**تست (مرورگر):** `runDeviceBenchmark()` عدد مثبت می‌دهد و کش را می‌نویسد؛ بار دوم از کش و بدون اجرا؛ تغییر `deviceMemory` (override) کش را باطل می‌کند؛ `heaviestWindow(document)` بازه‌ای را می‌دهد که بیشترین `isVisibleAt` را دارد (تست خالص جدا).

## P4b-06 · طرح قطعه‌ها (خالص)
**فایل جدید:** `export/chunk-plan.ts`:
```ts
export const CHUNK_SECONDS = 2;
export interface ChunkPlan { totalFrames: number; chunkFrames: number; chunks: { index: number; first: number; end: number /* exclusive */ }[] }
export const chunkPlan = (duration: number, fps: number): ChunkPlan;
```
- `totalFrames = max(1, round(duration * fps))`؛ `chunkFrames = CHUNK_SECONDS * fps`؛ `chunks` پوشش بدون هم‌پوشانی؛ آخرین قطعه کوتاه‌تر مجاز است.
- `timestampUs(frame, fps) = Math.round(frame * 1_000_000 / fps)` (هرگز جمع‌زنی نمی‌شود).

**تست:** ۵ ثانیه ۳۰fps → ۳ قطعه (۶۰، ۶۰، ۳۰) و `totalFrames 150`؛ ۶۰ ثانیه ۶۰fps → ۳۰ قطعه‌ی ۱۲۰ فریمی؛ ۰.۱ ثانیه → ۱ قطعه ۳ فریمی؛ پوشش: اجتماع بازه‌ها = `[0,total)` بدون فاصله؛ `timestampUs(1, 30) = 33333`، `timestampUs(30, 30) = 1_000_000`، و برای ۲۹.۹۷ نیست (fps فقط ۲۴/۳۰/۶۰ است: `timestampUs(1, 24) = 41667`).

## P4b-07 · رکوردهای job
**فایل جدید:** `export/job-types.ts` (zod):
```ts
export const JOB_STATUSES = ["queued","running","paused","muxing","done","failed","cancelled","expired"] as const;
export const jobSchema = z.object({
  jobId: z.string(), designId: z.string(),
  createdAt: z.number(), updatedAt: z.number(),
  status: z.enum(JOB_STATUSES),
  tierId: z.string(), width: z.number(), height: z.number(), fps: z.union([z.literal(24), z.literal(30), z.literal(60)]),
  codec: z.object({ family: z.string(), string: z.string(), container: z.enum(["mp4","webm"]) }), bitrate: z.number(), hardware: z.boolean(),
  /** What the video was made from. */
  revision: z.number(), snapshotHash: z.string(), snapshotAt: z.number(),
  totalFrames: z.number(), chunkFrames: z.number(), totalChunks: z.number(),
  /** Set by the first finished chunk; later chunks must match. Base64 of the codec's `description`. */
  decoderConfig: z.object({ codec: z.string(), codedWidth: z.number(), codedHeight: z.number(), description: z.string().optional() }).optional(),
  /** How many chunk renders were started, counting renders that were repeated. */
  attempts: z.number(),
  error: z.string().optional(),
  output: z.object({ file: z.string(), bytes: z.number(), createdAt: z.number(), downloaded: z.boolean() }).optional(),
});
export type DecoderConfigRecord = NonNullable<z.infer<typeof jobSchema>["decoderConfig"]>;
export const chunkRecordSchema = z.object({
  index: z.number(),
  packets: z.array(z.object({ key: z.boolean(), timestampUs: z.number(), durationUs: z.number(), data: z.instanceof(ArrayBuffer) })),
});
```
- **snapshot:** `localStore.put(designId, "snapshot", jobId, { document })`؛ `snapshotHash = sha256(JSON.stringify(document))` hex (`crypto.subtle.digest`)؛ تابع `hashDocument` خالص-غیرهم‌زمان.

**تست:** `jobSchema.parse` ساختار معتبر را می‌پذیرد و `status: "x"` را رد می‌کند؛ `hashDocument` برای دو سند مساوی یکی و برای تفاوت یک کاراکتر متفاوت است؛ `chunkRecordSchema` ArrayBuffer را می‌پذیرد و `Uint8Array` را رد می‌کند.

## P4b-08 · انبار job
**فایل جدید:** `export/job-store.ts` (فقط روی `localStore`):
`createJob(job, document)`، `readJob(designId, jobId)`، `updateJob(designId, jobId, patch)` (خواندن‌ـ‌ادغام‌ـ‌نوشتن؛ فقط نویسنده‌ی دارای قفل)، `listJobs(designId)`، `doneChunks(designId, jobId): Promise<Set<number>>` (از `localStore.list(designId, "export-chunk")` با پیشوند `<jobId>/`)، `putChunk(designId, jobId, record)`، `readChunk(...)`، `readSnapshot(...)`، `removeJob(designId, jobId)` (job، snapshot، همه‌ی قطعه‌ها).

**تست (مرورگر):** `createJob` سپس `readJob` برابر؛ `putChunk` برای index ۰ و ۲ → `doneChunks = {0,2}`؛ `removeJob` همه‌ی کلیدهای job را می‌برد و کلید job دیگر را نه؛ خواندن job با شکل نامعتبر `undefined` می‌دهد و پرتاب نمی‌کند.

## P4b-09 · کارگر قطعه
**فایل‌های جدید:** `workers/export-chunk-api.ts` و `workers/export-chunk.worker.ts` (+ `export/chunk-renderer.ts` که منطق را دارد و تست‌پذیر است).
```ts
export interface ChunkInit { designId: string; jobId: string }
export interface ChunkWorkerApi {
  /** Loads the job's snapshot and resources once; later calls use it. */
  init: (init: ChunkInit) => Promise<void>;
  /** Renders and stores one chunk. Resolves with its size and the decoder config the encoder gave. */
  renderChunk: (index: number) => Promise<{ index: number; bytes: number; decoderConfig: DecoderConfigRecord }>;
  cancel: () => void;
}
```
الگوریتم `renderChunk(index)` (از `readJob`/`readSnapshot`، بدون ارسال سند در پیام):
۱. `chunk = chunkPlan(...)[index]`؛ `OffscreenCanvas(job.width, job.height)`، context با `{ alpha: false }`؛ `painter` = `createDocumentPainter` (اگر فاز ۳ اجرا شد) یا `paintDocument`.
۲. `encoder = new VideoEncoder({ output, error })`؛ `output(chunk, meta)`: `packets.push({ key: chunk.type === "key", timestampUs: chunk.timestamp, durationUs: chunk.duration ?? frameUs, data: copy(chunk) })`؛ اولین `meta.decoderConfig` را نگه دار.
۳. `encoder.configure({ codec, width, height, bitrate, framerate: fps, hardwareAcceleration: job.hardware ? "prefer-hardware" : "no-preference", latencyMode: "quality", avc: {format:"avc"} (یا hevc) })`.
۴. حلقه `for frame in [first, end)`:
   - `if (signal.aborted) throw AbortError`.
   - `context.setTransform(scale,0,0,scale,0,0)`؛ `paintDocument(context, snapshot, {width: designWidth, height: designHeight}, time)` که `time = Math.min(frame / fps, duration)`.
   - `const videoFrame = new VideoFrame(canvas, { timestamp: timestampUs(frame, fps), duration: Math.round(1_000_000 / fps) })`.
   - **backpressure:** `if (encoder.encodeQueueSize > 4) await new Promise((r) => encoder.addEventListener("dequeue", r, { once: true }))`.
   - `encoder.encode(videoFrame, { keyFrame: frame === first })`؛ `videoFrame.close()` در `finally`.
۵. `await encoder.flush(); encoder.close()` (در `finally` هم `close` اگر باز است).
۶. اگر `job.decoderConfig` وجود دارد و `description` این قطعه با آن فرق دارد → `throw new ExportConfigMismatch()` (قطعه نوشته نمی‌شود).
۷. `putChunk(...)` یک رکورد می‌نویسد. داده‌ی هر packet با `const data = new ArrayBuffer(chunk.byteLength); chunk.copyTo(data)` ساخته شده است. `attempts` را مدیر افزایش می‌دهد، worker نمی‌نویسد.
۸. برگرداندن `{ index, bytes, decoderConfig }`.
- **تضمین منابع:** هر `VideoFrame` و `VideoEncoder` در `finally` بسته می‌شود؛ `ledger.open("video-frame")` برای هر فریم (در dev).
- `time` از شاخص محاسبه می‌شود، هرگز جمع نمی‌شود.

**تست‌ها:**
- (مرورگر، در worker واقعی) `renderChunk(0)` برای طرحی ۵ ثانیه‌ای ۳۰fps رکوردی با ۶۰ packet می‌نویسد که اولی `key: true` و `timestampUs` اولین ۰ و دومین ۳۳۳۳۳ است؛ رکورد `chunkRecordSchema` را می‌گذراند.
- `cancel()` وسط حلقه: `renderChunk` با `AbortError` رد می‌شود و **رکوردی نوشته نشده**.
- ۱۰ بار `renderChunk(0)` پشت هم: `ledger.counts()["video-frame"] === 0` (همه بسته).
- `description` متفاوت (با config ساختگی در `job`) → `ExportConfigMismatch` و رکوردی نوشته نشده.

## P4b-10 · mux نهایی
**فایل‌های جدید:** `workers/export-mux.worker.ts` + `export/mux.ts`. (درون worker چون `createSyncAccessHandle` فقط آنجاست.)
- `muxJob({designId, jobId})`: `output = new Output({ format: new Mp4OutputFormat({ fastStart: false }) /* یا WebMOutputFormat برای webm */, target: new StreamTarget(writable) })` که `writable` = `WritableStream` سفارشی (`storage/opfs.ts: syncWritable(handle)`) با `write(chunk) { handle.write(chunk.data, { at: chunk.position }) }`، `close() { handle.flush(); handle.close() }`.
- `source = new EncodedVideoPacketSource(codecFamilyName)`؛ `output.addVideoTrack(source, { frameRate: fps })`؛ `await output.start()`.
- برای `index = 0..totalChunks-1` به ترتیب: `readChunk` → برای هر packet: `new EncodedPacket(new Uint8Array(data), key ? "key" : "delta", timestampUs / 1e6, durationUs / 1e6)` و `await source.add(packet, first ? { decoderConfig } : undefined)`. اگر قطعه‌ای نبود: `throw ExportIncomplete`.
- `await output.finalize()`؛ برگرداندن `{ file, bytes }`.
- مدیر بعد از موفقیت `status: "done"` و `output` را می‌نویسد و **بعد** `export-chunk`ها و snapshot را پاک می‌کند (ترتیب مهم: اگر وسط پاک‌کردن کرش کرد، job `done` است و janitor قاعده‌ی ۴ باقی‌مانده را می‌برد).
- ⚠ **پیش از کد:** نام و امضای دقیق `EncodedVideoPacketSource`، `EncodedPacket`، `StreamTarget`، `Output` در **نسخه‌ی نصب‌شده‌ی mediabunny (1.66.5)** را از مستندات رسمی (mediabunny.dev) یا کد نمونه‌ی خودش تأیید کن؛ این راهنما از روی حافظه نوشته شده. اگر فرق داشت، این تسک را با امضای واقعی بنویس و اینجا اصلاح کن.

**تست (مرورگر):** job ساختگی با ۳ قطعه‌ی واقعی از P4b-09 → mux → فایل OPFS با `ftyp` در ۸ بایت اول، `duration` ویدیو در `<video>` ≈ مدت طرح (±۰.۱)، `videoWidth/Height` درست، و بعد از پخش `currentTime = 3` تصویر سیاه نیست (`drawImage` به canvas و `getImageData`). یک قطعه‌ی حذف‌شده → `ExportIncomplete` و فایل ناقص پاک می‌شود.

## P4b-11 · مدیر job
**فایل جدید:** `export/job-machine.ts` (خالص) و `export/job-manager.ts` (I/O با ports تزریقی).

ماشین حالت (خالص): `nextStatus(status, event): status | null` با رویدادهای `start`، `begin`، `chunkDone`، `allChunksDone`، `muxed`، `fail`، `cancel`، `leave` (خروج از پروژه/بستن)، `resume`، `expire`:
`queued→running(begin)`، `running→paused(leave)`، `paused→running(resume)`، `running→muxing(allChunksDone)`، `muxing→done(muxed)`، `done→expired(expire)`، هر وضعیت غیرنهایی→`failed(fail)` و →`cancelled(cancel)`. انتقال نامعتبر `null`.

```ts
export interface JobView { jobId: string; status: JobStatus; percent: number; etaSeconds: number | null; offer: …; startedAt: number; error?: string; /** another tab is rendering */ watching: boolean }
export class ExportJobManager {
  constructor(deps: ManagerDeps);                 // designId، store، createChunkWorker، mux، locks، wakeLock، notifier، now، workerCount()
  getView(): JobView | null;
  subscribe(listener: () => void): () => void;     // برای useSyncExternalStore
  start(offer: Offer, document: DesignDocument, revision: number): Promise<void>;
  resume(): Promise<"resumed" | "none" | "watching">;
  cancel(): Promise<void>;
  dispose(): void;                                 // کارگرها، قفل‌ها؛ job رو به paused (قطعه‌ی نیمه‌کاره دور ریخته می‌شود)
}
```
رفتار:
- **سقف:** یک job فعال برای هر طرح. `start` وقتی job فعال هست خطا نمی‌دهد: در صف (`queued`) می‌گذارد.
- **قفل:** `navigator.locks.request("export:" + designId, { ifAvailable: true }, run)`. اگر `null` (دست تب دیگر): `watching = true` و فقط `listJobs` هر ۱ ثانیه (یا `BroadcastChannel`) خوانده می‌شود؛ وقتی تب دیگر قفل را رها کرد (`navigator.locks.request` بدون `ifAvailable` در پس‌زمینه) و job هنوز ناتمام بود، این تب ادامه می‌دهد.
- **اجرا:** `todo = allIndices − doneChunks`؛ تا `workerCount()` کارگر؛ هر کدام `renderChunk(i)` برای اولین index آزاد؛ پس از هر قطعه `percent = done/total`، `etaSeconds` از میانگین زمان قطعه‌های همین اجرا (`null` تا ۲ قطعه)، `attempts++`.
- **خطای `ExportConfigMismatch`:** طبق G4-1: همه‌ی `export-chunk`های job پاک و از اول (`attempts` شمرده می‌شود). **خطای دیگر:** یک بار تلاش دوباره‌ی همان قطعه؛ دومی `failed` با `error`.
- **کم‌شدن کارگر:** اگر یک `configure` اضافه شکست خورد، `workerCount` به آنچه کار کرد کم می‌شود (ایمن؛ همان قطعه دوباره در صف).
- **پایان:** `muxing` → mux → `done` → `notifier.done(view)`.
- **`dispose()`:** `leave`؛ کارگرها `terminate`؛ قفل و Wake Lock آزاد؛ داده می‌ماند.
- **`cancel()`:** `cancelled` و فوراً `removeJob`.
- **Wake Lock** (`export/wake-lock.ts`): با `running` گرفته می‌شود (`navigator.wakeLock.request("screen")`)، با `visibilitychange: visible` دوباره، با پایان آزاد؛ نبودنش خطا نیست.
- **پیش از شروع:** `navigator.storage.persist()` (یک بار)، و بررسی فضا (P4b-04).

**تست‌ها (`_tests/job-manager.spec.ts` با ports ساختگی: انبار حافظه‌ای، کارگر ساختگی که فوری قطعه می‌نویسد، `locks` ساختگی):**
- `nextStatus` همه‌ی انتقال‌های جدول، و `done → running` نامعتبر است.
- `start` → همه‌ی قطعه‌ها رندر → `done`؛ `attempts === totalChunks`.
- **ادامه:** job با قطعه‌های ۰ و ۱ از قبل موجود: `resume()` فقط بقیه را رندر می‌کند و `attempts` برابر تعداد بقیه است.
- `dispose()` وسط اجرا: وضعیت `paused` و قطعه‌ی نیمه‌کاره ثبت نشده؛ `resume()` بعدی ادامه می‌دهد.
- قفل دست دیگری: `resume()` → `"watching"` و هیچ کارگری ساخته نمی‌شود.
- `ExportConfigMismatch`: همه‌ی قطعه‌ها پاک و دوباره رندر شد؛ `attempts` مجموع.
- یک خطای معمولی یک‌بار تلاش دوباره می‌شود؛ دو بار → `failed`.
- `cancel()` همه‌ی کلیدهای job را می‌برد.
- `workerCount` ۲ و اولین `configure` اضافه شکست: ادامه با ۱ کارگر.
- `etaSeconds` پیش از ۲ قطعه `null`.

## P4b-12 · تعداد کارگر
**فایل جدید:** `export/pool.ts`: `workerCount({ mobile, cores, pressure, limit }): number` خالص: دسکتاپ `min(floor(cores/2), 3)`، موبایل ۱؛ `pressure ∈ {"serious","critical"}` یکی کم (حداقل ۱)؛ `limit` از G4-2 (سقف encoder هم‌زمان). `export/pressure.ts`: `observePressure(onChange)` با `PressureObserver` (feature-detect؛ `source: "cpu"`) و `unobserve` در cleanup.
**تست:** جدول ترکیب‌ها: `(mobile false, cores 8) → 3`، `(cores 2) → 1`، `(mobile true, cores 8) → 1`، `pressure "critical"` از ۳ می‌شود ۲ و از ۱ می‌ماند ۱؛ `limit 1` همه را ۱ می‌کند.

## P4b-13 · اعلان پایان
**فایل جدید:** `export/notifier.ts`: `createNotifier(deps)` با `done(view)`، `resumed()`، `failed(view)`.
- صفحه قابل‌دیدن: `toast` با دکمه‌ی «دانلود».
- تب پنهان و `Notification.permission === "granted"`: `new Notification(title, { body, tag: jobId })` داخل `try/catch`. **اندروید Chrome سازنده‌ی `new Notification()` را رد می‌کند و اعلان واقعی به service worker نیاز دارد که این برنامه عمداً حذف می‌کند (`public/sw.js` kill-switch).** پس روی موبایل در عمل: toast وقتی کاربر برگشت + نشانگر عنوان تب. این محدودیت در UI وعده داده نمی‌شود («وقتی تمام شد خبرتان می‌کنیم» فقط وقتی تب قابل‌دیدن است یا Notification رسمی داریم).
- fallback همیشگی: `document.title = "✓ " + title` تا `visibilitychange: visible`.
- اجازه‌ی Notification **فقط هنگام اولین شروع export** و پس از توضیح داخل دیالوگ خواسته می‌شود (`Notification.requestPermission()` در همان gesture کلیک «شروع»)، و فقط روی دسکتاپ (`!profile.mobile`).

**تست:** با `Notification` و `document.visibilityState` ساختگی: صفحه‌ی visible → فقط toast؛ hidden + granted → `Notification` یک بار؛ hidden + سازنده‌ی پرتاب‌کننده → عنوان تب `✓` و استثنا بیرون نمی‌آید؛ بدون اجازه → عنوان تب.

## P4b-14 · UI
حذف می‌شوند (بعد از سبز شدن مسیر جدید): `hooks/use-video-export.ts`، `services/video-exporter.ts`، `workers/export-video.ts`، `workers/export.worker.ts`، `workers/export-api.ts`، `model/export-plan.ts` (و `components/export-button.tsx` با نسخه‌ی تازه جایگزین می‌شود).

فایل‌های جدید (هرکدام ≤ ۱۰۰ خط؛ الگوی پنل از `components/responsive-panel.tsx`):
- `hooks/use-export-job.ts`: `ExportJobManager` را برای `design.uuid` می‌سازد (`useState` lazy)، `useSyncExternalStore(manager.subscribe, manager.getView)`، در mount `void manager.resume()` (اگر `"resumed"`، `notifier.resumed()` → toast «ساخت ویدیو ادامه پیدا کرد»)، در unmount `manager.dispose()`.
- `components/export-dialog.tsx`: با باز شدن `probeDevice` و بنچمارک (P4b-05) در پس‌زمینه؛ فهرست `Offer`ها (`recommended` برچسب «پیشنهادی»، `slow` با زمان تخمینی، `very-slow` با هشدار، `disabled` با دلیل و فضای لازم، `hidden` نمایش داده نمی‌شود)؛ دکمه‌ی «شروع». اگر `VideoEncoder` نیست: دکمه غیرفعال و پیام «این مرورگر نمی‌تواند ویدیو بسازد».
- `components/export-chip.tsx`: جای `ExportButton` در header: بدون job آیکن دانلود؛ با job «ساخت ویدیو ۴۲٪» با لغو و (با کلیک) جزئیات و زمان تخمینی. `watching` → «در تب دیگر ساخته می‌شود».
- `components/export-outputs.tsx`: فهرست jobهای `done` همین طرح، «تا ساعت … قابل دانلود است»، دکمه‌ی دانلود (`export/download.ts`).
- `export/download.ts`: `File` از OPFS (`getFileHandle().getFile()`) → `URL.createObjectURL` → `<a download>` → `revokeObjectURL` بعد از **۶۰ ثانیه** (نه صفر: فایل بزرگ) → `updateJob({ output: { ...downloaded: true } })`. object URL در `ledger` ثبت.
- کارت طرح (`components/design-card.tsx`): `hooks/use-export-summary.ts` فقط `listJobs` را از IndexedDB می‌خواند (بدون worker) و «ساخت ویدیو نیمه‌کاره ۶۰٪» نشان می‌دهد.
- **کلیدهای i18n** زیر `features.studioV2.export`: `dialog.title`، `offer.recommended`، `offer.slow`، `offer.verySlow`، `offer.disabled`، `offer.storage` («فضای لازم {{size}}»)، `estimate` («حدود {{time}}»)، `start`، `chip.progress`، `chip.watching`، `chip.cancel`، `resumed`، `done`، `download`، `expiresAt` («تا ساعت {{time}} قابل دانلود است»)، `keepOpen` («برای سریع‌تر شدن، این صفحه را باز نگه دارید»)، `cardInProgress`، `unsupported`، `failed`، `retry`. کلیدهای قدیمی `start/progress/cancel/failed/unsupported` اگر معنایشان عوض نمی‌شود بمانند.

## P4b-15 · تست‌های سرتاسر (Playwright، `_tests/studio-v2-export.spec.ts`)
۱. **پیشنهادها:** دیالوگ باز می‌شود و حداقل یک ردیف `recommended` یا `slow` و دکمه‌ی شروع دارد.
۲. **سرتاسر:** طرح کوچک با یک متن → شروع → دانلود می‌شود؛ فایل > ۱۰۰۰ بایت با `ftyp` یا EBML؛ **هیچ long task بالای ۵۰ms** (همان مکانیزم تست موجود).
۳. **ادامه:** طرح ۶۰ ثانیه‌ای، tier `720p30`. صبر تا `doneChunks ≥ 2` (poll روی IndexedDB با `page.evaluate`)، `page.reload()`، ادیتور خودکار ادامه می‌دهد (toast «ادامه پیدا کرد»)؛ دانلود نهایی معتبر؛ `job.attempts <= totalChunks + 1`.
۴. **دو تب:** `context.newPage()` همان طرح: فقط یکی رندر می‌کند (`watching` در دیگری)؛ با بستن اولی، دومی ادامه می‌دهد.
۵. **snapshot:** وسط export متنی اضافه می‌شود؛ سند snapshot ذخیره‌شده با سند لحظه‌ی شروع برابر است و در `JobView` «از نسخه‌ی ساعت …» نشان داده می‌شود.
۶. **لغو:** همه‌ی کلیدهای `design/<id>/export-*` و snapshot پاک‌اند.
۷. **انقضا:** `createdAt` خروجی را ۲۵ ساعت عقب ببر؛ صفحه‌ی فهرست را باز کن؛ janitor خروجی و فایل OPFS را می‌برد.
۸. **کارت:** بعد از reload وسط export، کارت طرح در فهرست «نیمه‌کاره» نشان می‌دهد.
۹. **نشت:** `window.__studioLedger.counts()` پس از پایان و لغو همه صفر.

## P4b-16 · پایان فاز ۴ب
- [ ] همه‌ی specهای unit و Playwright تازه + قبلی سبز؛ `typecheck`، `lint`، `build`.
- [ ] فایل‌های قدیمی export حذف و `STUDIO_V2_PERFORMANCE.md` (بخش‌های ۷ج، ۷ب، ۱۴) به‌روز با تصمیم‌های بالا (قطعه=رکورد، MP4 استاندارد، فرمول سرعت).
- [ ] روی یک گوشی واقعی، export سرتاسر با ادامه‌ی بعد از بستن تب دستی تست و در `STUDIO_V2_SPIKE_RESULTS.md` ثبت شود.

---

# فاز ۴ج — فقط با عدد: WebGPU و Clock

## P4c-01 · گیت G5
بعد از ۴ب و عدد spike: اگر روی دستگاه‌های هدف، 4K با Canvas2D (بنچمارک P3-01 و سرعت واقعی export) **زیر ۰.۵× زمان واقعی** است و رندر بیش از ۶۰٪ هر فریم را می‌گیرد (نه encoder)، ادامه بده؛ وگرنه این فاز **رد می‌شود** و عدد ثبت می‌شود.

## P4c-02 · adapter WebGPU (فقط اگر G5)
- `renderer/webgpu-renderer.ts` با همان قرارداد `paint(target, document, time)`؛ هر شیء یک بار با Canvas2D در بافت (`GPUTexture` از `copyExternalImageToTexture`) رسترایز و کش می‌شود (فقط تغییر ظاهر دوباره)، و هر فریم quadها با ماتریس و آلفای `poseAt` در یک render pass با یک shader WGSL ترکیب می‌شوند. خروجی `OffscreenCanvas` با context `webgpu` → `new VideoFrame(canvas, …)`.
- feature detection: `navigator.gpu` و `requestAdapter()`؛ رد شدن = adapter Canvas2D بدون خطا. `GPUDevice.destroy()` در `finally` و در `ledger`.
- **تست:** همان suite P3-04 روی هر دو adapter با تلرانس میانگین < ۳؛ بنچمارک P3-01 برای adapter تازه؛ فقط اگر سریع‌تر از Canvas2D بود به export وصل شود (انتخاب در `probeDevice`، نه user agent).

## P4c-03 · Clock و Media Worker (فعلاً برنامه‌ریزی نمی‌شود)
`Clock` (`AudioContext.currentTime` برای طرح صدادار) و Media Worker (دیکود ویدیوی منبع، ring buffer) فقط وقتی objectهای صدا/ویدیو در محصول تعریف شدند فاز جدا می‌گیرند (بخش ۳الف، ۴الف سند معماری). تا آن موقع `Playhead` فعلی (rAF) کافی و ساده است.

---

# فاز ۵ — تعاملات و AI

## P5-01 · کپشن فارسی (پیش از کد: تحقیق)
**`@perpix/caption-renderer` (`packages/caption-renderer`) از قبل «ظاهر یک کپشن در یک لحظه» را برای app و پنل admin می‌کشد (export: `.`، `./react`، `./offscreen`). کپشن را از نو ننویس.**
۱. `packages/caption-renderer/src/index.ts` و `offscreen.ts` را بخوان؛ نوشتن یک صفحه یادداشت (در همین فایل، زیر این بند): چه ورودی‌ای می‌گیرد (کلمه‌ها و زمان‌ها؟ preset؟)، آیا روی `OffscreenCanvasRenderingContext2D` می‌کشد، و آیا از `Painter` ما سازگار است.
۲. backend از قبل `caption presets` دارد (`perpix-core-api`، `CaptionPresetEntity`). با `grep -n "caption" src/shared/api/api.ts` فقط endpointهای مرتبط را پیدا کن (فایل را کامل نخوان).
۳. اگر API پکیج با `ObjectPainter` جور است: شیء `caption` در `objects/caption/` (اسکیما با `words: {text,start,end}[]` و `presetId`)، painter که به پکیج واگذار می‌کند (**هیچ منطق کشیدنی تکرار نشود**)، ثبت در `registry.ts` و `painters.ts` و `design-object.ts`، پنل افزودن. «کادر کلمه‌ی فعال» همان است که پکیج می‌کشد.
**گیت:** یادداشت بند ۱ و ۲ نوشته و کاربر تأیید کند، بعد کد.

### یادداشت تحقیق P5-01 (۳ دسامبر ۲۰۲۶، منتظر تأیید کاربر)
**۱. پکیج `@perpix/caption-renderer`**
- **ورودی:**
  - `CaptionTemplate` (نسخه‌ی ۲): فونت، پر کردن، stroke، سایه، `layout` (`anchor`، `offset`، `maxWidth`، `wordsPerPage`، `pauseMs`، `safeZone`)، `box` و نقش‌ها.
  - یک آرایه‌ی `CaptionWord` به شکل `{text, startMs, endMs, emphasis?, role?, emoji?}`. زمان‌ها میلی‌ثانیه‌اند، نه ثانیه.
  - تبدیل `config` خام preset به template با `normalizeTemplate(raw)` انجام می‌شود. فونت را `ensureCaptionFont` بار می‌کند.
- **روش کشیدن:** روی `OffscreenCanvasRenderingContext2D` نمی‌کشد. `CaptionRenderer` روی یک **لایه‌ی Konva** می‌کشد. `offscreenCaptions(template, words, width, height)` یک لایه‌ی Konva جدا از صفحه در worker می‌سازد و `render(timeMs)` یک **`OffscreenCanvas` به اندازه‌ی کل فریم** برمی‌گرداند. export نسخه‌ی قدیم studio (`features/studio/export/services/render-video.ts`) از همین روش استفاده می‌کند.
- **جای کپشن:** کپشن خودش جایش را در فریم پیدا می‌کند، با `anchor` و `offset` نسبت به کل فریم. در جعبه‌ی یک شیء نمی‌نشیند.

**۲. API:** backend مسیرهای `GET /api/v1/studio/caption-presets` و `.../mine` (POST، PUT، DELETE) و `.../{uuid}/copy` را دارد. پاسخ `CaptionPresetResponse` شامل `uuid`، `name`، `config` (شیء آزاد، ورودی `normalizeTemplate`)، `schema_version` و `is_active` است. نسخه‌ی قدیم studio همین‌ها را مصرف می‌کند (`features/studio/styles`).

**ناسازگاری با `ObjectPainter` (سه مورد):**
- **زمان:** `paint(painter, object)` زمان را نمی‌گیرد، ولی کپشن به `timeMs` نیاز دارد. انیمیشن اشیای ما از `poseAt` بیرون از painter می‌آید.
- **جعبه:** painter ما در جعبه‌ی `width×height` شیء از نقطه‌ی 0,0 می‌کشد، ولی کپشن کل فریم را لازم دارد و جایش را خودش تعیین می‌کند.
- **Konva و وضعیت:** پکیج Konva را وارد worker export می‌کند و وضعیت دارد: صفحه‌بندی، چیدمان کش‌شده و `destroy`. painter ما بی‌وضعیت است.

**پیشنهاد:** کپشن یک شیء معمولی نباشد، بلکه **یک لایه‌ی جدا بالای همه‌ی اشیا** باشد:
- سند یک فیلد اختیاری `captions: {presetId, words}` می‌گیرد. این کار مهاجرت `schema_version` ۳ را لازم دارد.
- ادیتور و export در هر فریم بعد از `paintObjects`، تصویر `offscreenCaptions(...).render(time*1000)` را با `drawImage` روی فریم می‌کشند.
- `document-painter.ts` نمونه‌ی `offscreenCaptions` را می‌سازد و در `dispose` آزادش می‌کند.
- هیچ منطق کشیدنی تکرار نمی‌شود.
- هزینه: یک `drawImage` تمام‌فریم در هر فریم، که باید با بنچمارک P3-01 اندازه گرفته شود.
- جایگزین: تغییر قرارداد `ObjectPainter` تا زمان و اندازه‌ی فریم را بگیرد. این تغییر به همه‌ی اشیا دست می‌زند و پیشنهاد نمی‌شود.

**سؤال‌های باز برای کاربر:**
- کلمه‌ها و زمان‌هایشان از کجا می‌آیند؟ طرح استودیو صدا ندارد، پس یا کاربر دستی تایپ می‌کند یا رونویسی از یک فایل صوتی انجام می‌شود که فعلاً شیء صدا هم نداریم.
- فقط یک کپشن در هر طرح کافی است؟

## P5-02 · دستیار AI (`DesignAssistant`)
**وابسته به backend:** endpoint وجود ندارد. قرارداد پیشنهادی (در `perpix-core-api`، ماژول `studio`، پس از تصمیم کاربر): `POST /api/v1/studio/designs/{uuid}/assist` با بدنه `{ prompt: string, document: <سند فعلی> }` و پاسخ `{ commands: <آرایه‌ای که frontend با parseCommands اعتبارسنجی می‌کند> }`.
فرانت (بعد از `scripts:generate-api`):
- `services/design-assistant.ts`: `DesignAssistant.propose` را روی `apiClient` پیاده می‌کند.
- `components/assistant-panel.tsx` (≤ ۱۰۰ خط): جعبه‌ی پرامپت، «اعمال» → `const parsed = parseCommands(raw)`؛ اگر `!ok` **هیچ چیز اعمال نمی‌شود** و toast خطا؛ وگرنه `runCommands(commands, canvas)` (یک گام history).
- **i18n:** `features.studioV2.assistant.*`.
**تست Playwright:** پاسخ mock شده با دو فرمان (`add` متن و `animate fade`) → هر دو روی بوم، **یک** undo هر دو را برمی‌دارد؛ پاسخ خراب (preset ناشناخته) هیچ تغییری نمی‌دهد و `PUT`ی فرستاده نمی‌شود.

## P5-03 · `@use-gesture/react` (فقط اگر کد کم شود) ⚠ نیاز به تأیید نصب
روش: در یک شاخه‌ی آزمایشی، فقط pinch و wheel در `hooks/use-timeline-zoom.ts` (۱۲۲ خط) را جایگزین کن (کشیدن clip روی Konva می‌ماند چون رویداد DOM نیست). **می‌ماند فقط اگر:** ≥ ۴۰ خط کم شود و همه‌ی تست‌های زوم/pinch در `studio-v2-designs.spec.ts` (خطوط ~۷۹۷ تا ~۸۲۰ و تست pinch) بدون تغییر سبز شوند. وگرنه شاخه دور ریخته و دلیلش اینجا ثبت می‌شود.

## P5-04 · `rbush` (فقط با عدد)
`_tests/snap-benchmark.spec.ts` (خالص): `snapBounds` (`model/snapping.ts`) با ۵۰۰ هدف، p95 زمان هر حرکت. اگر بیش از ۲ms بود و به آن بودجه‌ی ۱۶ms drag آسیب می‌زند: ⚠ نصب `rbush`، ساخت index یک بار در `beginGesture` (`design-canvas.tsx`، نه در هر حرکت). وگرنه رد و عدد ثبت.

## P5-05 · حذف پس‌زمینه (فقط اگر محصول بخواهد و P2-08 انجام شده) ⚠ نیاز به تأیید نصب
`@imgly/background-removal` با `import()` پویا در `workers/background.worker.ts`؛ ورودی `ImageBitmap`، خروجی فایل تازه (طبق تصمیم P2-08)؛ پیشرفت دانلود مدل نشان داده شود؛ بدون WebGPU fallback به wasm؛ لغو با `AbortSignal`؛ تست با تصویر کوچک و mock مدل. bundle اصلی نباید بزرگ شود (`pnpm build` و مقایسه‌ی chunkها قبل و بعد).

---

# فاز ۶ — افکت‌ها (فقط با اولین افکت محصول)

وقتی محصول اولین افکت (مثلاً blur، رنگ‌آمیزی، یا انتقال بین صحنه) را تعریف کرد: ۱) افکت را به‌عنوان پارامتر روی `animation` یا فیلد جدا در `base.ts` (با مهاجرت `schema_version` بعدی و `MIGRATIONS[2]`)؛ ۲) پیاده‌سازی Canvas2D (`filter` روی context) و اندازه‌گیری 1080p زیر ۲ms؛ ۳) فقط اگر Canvas2D نرسید و G5 درست بود، shader WGSL با fallback WebGL2 در adapter فاز ۴ج. هیچ افکتی بدون عدد و تست پیکسلی وارد نمی‌شود.

---

## ضمیمه الف — درخت فایل‌های تازه
```
model/animation/animation.ts        model/animation/pose.ts
storage/store.ts                    storage/keys.ts          storage/local-store.ts
storage/opfs.ts                     storage/sweep-plan.ts    storage/janitor.ts     storage/draft.ts
services/resource-ledger.ts
renderer/document-painter.ts        (فقط اگر G3)
export/types.ts  tiers.ts  device-profile.ts  offers.ts  benchmark.ts  reference-document.ts
export/chunk-plan.ts  job-types.ts  job-store.ts  job-machine.ts  job-manager.ts
export/pool.ts  pressure.ts  notifier.ts  wake-lock.ts  download.ts  mux.ts  chunk-renderer.ts
workers/export-chunk.worker.ts  export-chunk-api.ts  export-mux.worker.ts  benchmark.worker.ts
hooks/use-storage-sweep.ts  use-export-job.ts  use-export-summary.ts
components/animation-panel.tsx  export-dialog.tsx  export-chip.tsx  export-outputs.tsx
_tests/*.spec.ts  (animation-schema، pose، object-schema، document، paint-document، export-plan، design-command،
                   storage، keys، sweep-plan، render-benchmark، render-parity، tiers، offers، chunk-plan، job-types،
                   job-store، job-manager، pool، notifier، studio-v2-leaks، studio-v2-export)
```
حذف‌شده در ۴ب: `hooks/use-video-export.ts`، `services/video-exporter.ts`، `workers/export-video.ts`، `workers/export.worker.ts`، `workers/export-api.ts`، `model/export-plan.ts`.

## ضمیمه ب — ترتیب merge
۱. فاز ۱ (۱۰ تسک) ← یک PR. ۲. فاز ۲ بدون P2-08 ← یک PR. ۳. فاز ۳ (P3-01 و بسته به G3 بقیه) ← یک PR کوچک. ۴. فاز ۴الف (روی گوشی، بدون merge کد production؛ صفحه‌ی dev-only می‌تواند merge شود) ← نتیجه‌ی spike. ۵. فاز ۴ب ← سه PR: (الف) خالص‌ها P4b-01..۰۷، ۱۲ با تست؛ (ب) کارگرها و job-manager P4b-08..۱۱ و ۱۳؛ (پ) UI و حذف کد قدیمی P4b-14..۱۵. ۶. فاز ۴ج، ۵، ۶ فقط با گیت‌شان.
هر PR: `typecheck`، `lint`، `build`، همه‌ی Playwright studio سبز، `graphify update .`، `REFACTOR_STATUS.md` به‌روز.

## ضمیمه پ — تصمیم‌های باز (کاربر باید جواب بدهد)
| # | سؤال | پیش‌فرض من | کجا اثر دارد |
|---|---|---|---|
| D1 | پیش‌نویس ذخیره‌نشده‌ی **طرحی که روی سرور منقضی شده** هم پاک شود؟ (سند معماری می‌گوید «هرگز خودکار»، ولی کاربر طرح منقضی را نمی‌تواند باز کند، پس نگه‌داشتنش یتیم‌ماندن است) | پاک شود | P2-04 قاعده‌ی ۱ |
| D2 | بایت تصویر: روی سرور (فایل‌منیجر) یا فقط محلی؟ | سرور + کش محلی | P2-08 |
| D3 | اعلان سیستمی روی موبایل ممکن نیست (service worker حذف شده). قبول است که روی موبایل فقط toast و عنوان تب باشد؟ | بله | P4b-13 |
| D4 | شروع فاز ۱؟ | بله | — |
| D5 | قرارداد endpoint دستیار AI در backend | بعد از ۴ب | P5-02 |
