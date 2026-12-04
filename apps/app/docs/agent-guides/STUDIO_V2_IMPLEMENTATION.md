# راهنمای اجرایی Studio v2

> برای: مهندس (یا agent) که بدون زمینه‌ی قبلی باید کار را پیاده کند. «چرا» در
> [STUDIO_V2_PERFORMANCE.md](STUDIO_V2_PERFORMANCE.md) است؛ اینجا فقط «چه چیز، در کدام فایل، با چه امضا، با کدام تست».
> **دامنه (۴ دسامبر ۲۰۲۶):** قابلیت تازه ساخته نمی‌شود. فازهای ۱ تا ۳ انجام شده‌اند و باقی کار فقط جایگزینی کد دست‌نویس
> با پکیج استاندارد و قابل‌گسترش است (فاز ۴).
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
`workers/export-video.ts`: `paintDocument(...)` → `painter.paint(context, time)` با `createDocumentPainter(document, size, { scale: plan.scale })`؛ `dispose()` در `finally`. `workers/render-frame.ts` همان‌طور (یک فریم، بدون سود کش؛ همان `paintDocument` می‌ماند).
**Playwright:** تست export موجود سبز؛ بنچمارک P3-01 دوباره، عدد جدید در گزارش.

## P3-04 · هم‌شکلی ادیتور و رندر
**فایل جدید:** `_tests/render-parity.spec.ts` (مرورگر، با `page.goto("/")` و import از `/src/...`): دو `OffscreenCanvas` ۲۰۰×۲۰۰ بساز. روی اولی `paintDocument` با یک آیکن (`iconPainter`) و روی دومی همان‌چیزی که `Path` در `icon-object.tsx` می‌کشد: `scale(width/ICON_VIEWBOX, height/ICON_VIEWBOX)` و `fill(new Path2D(loadedIconCatalog().path(name)))` با همان رنگ. میانگین اختلاف کانال‌ها < ۲ از ۲۵۵ و هیچ پیکسل با اختلاف > ۶۴. متن با `textPainter` مشترک است و تست لازم ندارد. اگر اختلاف از حد گذشت، خطا در `icon-object.tsx` (scale یا offset) است، نه در تست.

---


# فاز ۴ — جایگزینی کد دست‌نویس با پکیج

**هدف این راهنما از اینجا به بعد:** هیچ قابلیت تازه‌ای ساخته نمی‌شود. فقط جاهایی که ما چیزی را دستی نوشته‌ایم که یک
پکیج استاندارد درست‌تر و قابل‌گسترش‌ترش را دارد، با آن پکیج جایگزین می‌شوند. رفتار برای کاربر نباید عوض شود.

**قاعده‌ی هر جایگزینی:**
- همه‌ی تست‌های موجود همان بخش **بدون تغییر** سبز بمانند. تست فقط وقتی عوض می‌شود که به جزئیات داخلی کد قدیمی بسته بوده.
- کد دست‌نویس واقعاً حذف شود. شمارش خطوط قبل و بعد در `REFACTOR_STATUS.md` ثبت شود.
- اگر کد کم نشد یا تستی بدون دلیل شکست، شاخه دور ریخته می‌شود و دلیلش زیر همان بند ثبت می‌شود.
- اندازه‌ی bundle (`pnpm build`) قبل و بعد مقایسه شود.
- پکیجی که نصب نیست با «⚠ نیاز به تأیید نصب» علامت خورده و بدون اجازه‌ی صریح کاربر نصب نمی‌شود.

## P4-01 · easeها با `gsap` (نصب است)
**الان:** `model/animation/pose.ts` جدول `EASES` با فرمول‌های دستی `linear`، `easeOut` و `easeInOut` دارد.
**بعد:** `gsap.parseEase(...)` همان تابع `(t) => number` را می‌دهد و همه‌ی easeهای gsap (`power`، `back`، `elastic`، `steps` و …)
بدون فرمول تازه در دسترس می‌شوند. نام‌های ذخیره‌شده در سند (`ANIMATION_EASES`) عوض نمی‌شوند و فقط به نام gsap نگاشت می‌شوند
(`easeOut` → `power3.out`، `easeInOut` → `power3.inOut`). این یعنی سند نیازی به مهاجرت ندارد.
**ریسک:** `poseAt` در worker export هم اجرا می‌شود. اول تست کن `import { gsap } from "gsap"` در worker خطا نمی‌دهد.
**تست:** `_tests/animation.spec.ts` بدون تغییر سبز، و `render-parity` و تست export سبز.

## P4-02 · `Playhead` با timeline متوقف `gsap` (نصب است)
**الان:** `hooks/use-playhead.ts` (۱۱۷ خط) یک ساعت دستی با `requestAnimationFrame`، `performance.now` و مدیریت listener است.
**بعد:** یک `gsap.timeline({ paused: true })` به طول طرح. `seek`، `play`، `pause` و `onUpdate` را خود gsap می‌دهد و lag smoothing
و توقف در تب پنهان را هم دارد. `AGENTS.md` استفاده از gsap را دقیقاً برای «timeline قابل seek استودیوی بوم» مجاز کرده است.
پاک‌سازی با `useGSAP` انجام می‌شود. API بیرونی `Playhead` (`time`، `seek`، `play`، `pause`، `toggle`، `subscribe`) ثابت می‌ماند تا
مصرف‌کننده‌ها دست نخورند.
**می‌ماند فقط اگر:** فایل کوتاه‌تر شود و تست‌های پخش و playhead در `studio-v2-designs.spec.ts` بدون تغییر سبز باشند.

## P4-03 · ژست‌های تایم‌لاین با `@use-gesture/react` ⚠ نیاز به تأیید نصب
**الان:** `hooks/use-timeline-zoom.ts` (۱۲۲ خط) pinch با چند pointer و wheel با Ctrl را دستی دنبال می‌کند.
`followPointer` در `hooks/use-timeline-drags.ts` کشیدن را با `pointermove` روی `window` دستی دنبال می‌کند.
**بعد:** `usePinch` و `useWheel` برای زوم، و `useDrag` فقط برای کشیدن‌هایی که روی DOM است. کشیدن clip روی Konva می‌ماند، چون
رویداد DOM نیست.
**می‌ماند فقط اگر:** حداقل ۴۰ خط کم شود و تست‌های زوم و pinch در `studio-v2-designs.spec.ts` بدون تغییر سبز باشند.

## بررسی‌شده و دست‌نویس می‌ماند
| کد | چرا پکیج نمی‌خواهد |
|---|---|
| `model/snapping.ts` | بنچمارک (`_tests/snap-benchmark.spec.ts`) با ۵۰۰ هدف p95 کمتر از ۱ms داد. `rbush` لازم نیست |
| `hooks/use-row-window.ts` | ۴۵ خط است و ردیف‌ها روی Konva کشیده می‌شوند. `@tanstack/react-virtual` کدی کم نمی‌کند |
| `storage/*` | خودش روی `idb-keyval` نوشته شده است. باقی‌اش قواعد مخصوص پرپیکس است (مالک داده، پاک‌سازی) |
| `storage/opfs.ts` | لایه‌ی نازک روی API مرورگر است و پکیج استاندارد و نگه‌داری‌شده‌ای برایش نیست |
| `objects/text/text-layout.ts` | شکست خط با `measureText` مرورگر است و شکل‌دهی فارسی را خود مرورگر انجام می‌دهد |
| `model/design-command.ts` | روی `zod` و `immer` است. چیزی دستی نیست که پکیجی جایش را بگیرد |
| export (`workers/export-video.ts`) | روی `mediabunny` و `comlink` است |

## از دامنه‌ی این کار بیرون رفت
این‌ها قابلیت تازه‌اند، نه جایگزینی، و از این پلن حذف شدند:
- export پس‌زمینه‌ای و قابل‌ادامه (فاز ۴ب قبلی): قطعه‌ها، job، اعلان، پروفایل دستگاه.
- WebGPU، `Clock` و Media Worker (فاز ۴ج قبلی).
- دستیار AI، حذف پس‌زمینه، کپشن و افکت‌ها (فازهای ۵ و ۶ قبلی).
- شیء تصویر (P2-08).

**باقی‌مانده‌ی کار قبلی:** صفحه‌ی dev `/studio-v2/_spike` (`export/spike/`، `workers/spike.worker.ts`، `components/export-spike.tsx`)،
`export/tiers.ts` و `STUDIO_V2_SPIKE_RESULTS.md` برای فاز ۴ب ساخته شده بودند و دیگر مصرف‌کننده ندارند. حذفشان منتظر تأیید کاربر است.

---

## ضمیمه — ترتیب merge
۱. فاز ۱ ← یک PR. ۲. فاز ۲ ← یک PR. ۳. فاز ۳ ← یک PR. ۴. هر بند فاز ۴ ← یک PR کوچک جدا، تا اگر یکی رد شد بقیه بمانند.
هر PR: `typecheck`، `lint`، `build`، همه‌ی Playwright studio سبز، `graphify update .`، `REFACTOR_STATUS.md` به‌روز.

## ضمیمه — تصمیم‌های باز (کاربر باید جواب بدهد)
| # | سؤال | پیش‌فرض من | کجا اثر دارد |
|---|---|---|---|
| D1 | پیش‌نویس ذخیره‌نشده‌ی **طرحی که روی سرور منقضی شده** هم پاک شود؟ | پاک شود | P2-04 قاعده‌ی ۱ |
| D2 | نصب `@use-gesture/react` | بعد از P4-01 و P4-02 | P4-03 |
| D3 | حذف کد spike و `tiers.ts` که دیگر مصرف‌کننده ندارند | حذف شود | باقی‌مانده‌ی کار قبلی |
