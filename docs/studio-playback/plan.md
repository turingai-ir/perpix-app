# پلن پخش تایم‌لاین استودیو روی موبایل

> **وضعیت: موقت.** معماری رندر نهایی (Canvas2D / Pixi / WebGL خام) پس از اجرای بنچمارک روی گوشی واقعی قطعی می‌شود. هر چیزی که به نتیجه‌ی محک وابسته نیست همین حالا قطعی است.
> شواهد و منبع‌ها: [گزارش تحقیق](../research/reports/معماری%20بهینه%20پخش%20ویدیو%20موبایل.md). پیش‌نویس‌های قبلی در [`archive/`](./archive/) هستند.

## ۱. هدف و دامنه
- پخش روان تایم‌لاین روی iOS 17+ و Android 13+ (دستگاه‌های ۲۰۲۳ به بعد). عدد دقیق کف از analytics تنظیم شود.
- موبایل اول؛ بدون وابستگی تازه تا زمانی که محک لازم‌بودنش را نشان دهد (نصب `pixi.js` نیازمند تأیید صریح است).

## ۲. اصول قطعی (مستقل از نتیجه‌ی محک)
1. **صحنه مدل خالص است و رندر تابع (scene, t).** یک scene builder مشترک برای preview و export (حل ریشه‌ای parity و بازسازی بعد از context loss/reload).
2. **ساعت واحد از صدا** (`AudioContext`)؛ هنگام stall ساعت می‌ایستد. مصرف‌کننده‌ها `mediaTime`/`expectedDisplayTime` را می‌خوانند، نه `currentTime`.
3. **صدا:** `AudioBufferSourceNode` زمان‌بندی‌شده + `GainNode`؛ AudioWorklet فقط ارتقا. بدون `SharedArrayBuffer`. iOS ‏`HTMLMediaElement.volume` را نادیده می‌گیرد؛ `OfflineAudioContext` در Worker نیست.
4. **FrameSource قابل تعویض:** `VideoElementSource` (pool ۲–۳ عنصر `muted playsinline`) یا `WebCodecsSource` (mediabunny).
5. **Compositor قابل تعویض:** Canvas2D پیش‌فرض، WebGL2 فقط با شاهد، WebGPU اختیاری؛ handleهای تعامل در DOM/SVG.
6. **کپشن فارسی** با Canvas2D (`paintDocument`) رسم می‌شود و فقط هنگام تغییر به‌صورت texture/bitmap آپلود می‌شود. `BitmapText` حروف فارسی را وصل نمی‌کند و `HTMLText` به DOM نیاز دارد. فونت در Worker: `fetch` + `FontFace` از `ArrayBuffer` + `self.fonts`.
7. **Tier با تشخیص واقعی قابلیت** (نه نسخه‌ی OS): `getContext` واقعی در Worker، `isConfigSupported`، decode آزمایشی از فایل خود کاربر، micro-benchmark. HEVC در Safari ممکن است `true` بدهد و fail شود؛ VP8/VP9 روی iOS سخت‌افزاری نیست.
8. **Decoder:** تعداد هم‌زمان کم (۲–۳ فعال، سقف ۴؛ عدد از شواهد غیررسمی است). بعد از background، decoder از نو ساخته/configure و به keyframe قبلی seek شود. `QuotaExceededError` را در error callback انتظار داشته باشید. `VideoFrame` را خودمان `close()` می‌کنیم.
9. **حاکم فریم (governor):** تنزل خودکار کیفیت/نرخ/proxy با اندازه‌ی frame-time. جزئیات: [`archive/v3-pixi.md`](./archive/v3-pixi.md) §۸.۲.
10. **حافظه:** بودجه‌ی کاری زیر ۱ گیگابایت (سقف kill در iOS رقم رسمی ندارد؛ گزارش‌ها ۱.۵–۳ گیگابایت). proxy برای ویدیوی >1080p یا نرخ بالا.
11. **چرخه‌ی عمر:** روی `hidden` توقف، ذخیره‌ی playhead، آزادسازی decoder/frameها؛ روی `visible` `audioContext.resume()` با timeout و بازسازی منابع GL. بعد از context loss صحنه دوباره رسم می‌شود (فریم بسته‌شده قابل آپلود مجدد نیست).

## ۳. Tierها
| Tier | دستگاه | پخش | رندر | صدا |
| :--- | :--- | :--- | :--- | :--- |
| T0 | Android ضعیف یا micro-benchmark ضعیف | `<video>` + proxy ≤540p | Canvas2D main thread، کپشن از پیش rasterize | BufferSource |
| T1 | iOS 17–18، Android میان‌رده | hybrid؛ در Safari decode روی main thread تا محک Worker را ثابت کند | Canvas2D (Worker یا main) | BufferSource |
| T2 | iOS 26+، Android جدید | WebCodecs کامل (اگر محک برد) | Canvas2D یا WebGL2؛ WebGPU اختیاری | BufferSource؛ worklet در صورت نیاز |

## ۴. دروازه‌های تصمیم (فقط این‌ها نیاز به اندازه‌گیری دارند)
بنچمارک: `apps/app/bench/`. قاعده‌ی تصمیم پیشنهادی:

| سنجه | اگر نتیجه چنین بود | آنگاه |
| :--- | :--- | :--- |
| `texImage2D(VideoFrame)` نزدیک `drawImage` (بدون copy CPU) | بله | WebGL2/Pixi برای مسیر WebCodecs ارزش بررسی دارد |
| همان سنجه چند برابر کندتر | بله | Canvas2D می‌ماند؛ Pixi/WebGL لازم نیست |
| decode در Worker روی Safari بدون jitter | بله | decode در Worker؛ وگرنه main thread |
| `<video>` از فایل OPFS روی iOS روان و بدون خطا | بله | OPFS مستقیم؛ وگرنه proxy کوچک در حافظه/IndexedDB |
| shaping فارسی در `fillText` داخل Worker روی Safari 17 یکسان با main | بله | رسم کپشن در Worker؛ وگرنه روی main thread + انتقال `ImageBitmap` |
| decoder هم‌زمان ≥ ۳ روی iOS | بله | pool ۳؛ وگرنه ۲ |
| decoder سالم بعد از background | بله | فقط seek؛ وگرنه بازسازی کامل |

پس از محک: انتخاب موتور (A `<video>` + overlay، B/C WebCodecs + Canvas2D، D WebCodecs + WebGL2/Pixi) و ثبت در این سند.

## ۵. فازها
> فازبندی اجرایی روی کد فعلی (فایل‌ها، معیار خروج): [`refactor.md`](./refactor.md). جدول زیر نمای کلی است.

| فاز | محتوا | وابسته به محک؟ |
| :--- | :--- | :--- |
| ۰ | اجرای محک روی ≥۳ گوشی (iPhone 15 با iOS 17/18/26، Android میان‌رده ۲۰۲۳، Android ارزان‌تر) و ثبت نتیجه | — |
| ۱ | اصلاح‌های ارزان روی مسیر فعلی: امضای پایدار کلیپ صوتی، کلید کش پایدار زیرنویس، حذف `batchDraw` بی‌مورد، محدود کردن `pixelRatio` هنگام play | خیر |
| ۲ | scene builder مشترک preview/export | خیر |
| ۳ | موتور صوتی با ساعت واحد (BufferSource) | خیر |
| ۴ | `engine-capability` (تشخیص Tier) و governor | خیر |
| ۵ | مدیریت lifecycle موبایل (background، context loss، `interrupted`) و حافظه/proxy | خیر |
| ۶ | FrameSource و Compositor انتخاب‌شده با feature flag، به‌ترتیب T1 سپس T2 | **بله** |
| ۷ | filmstrip در Worker | خیر |
| ۸ | RUM و تنظیم آستانه‌ها با داده‌ی واقعی | خیر |
| ۹ | (اختیاری) export با همان scene builder | خیر |

## ۶. معیارهای پذیرش (اهداف پیشنهادی)
- ≥ ۹۵٪ فریم‌های ارائه‌شده در ۵ دقیقه پخش؛ seek تا اولین فریم ≤ ۲۰۰ms مطلوب و ≤ ۴۰۰ms قابل قبول؛ ۰ فریم خطا در pause دقیق.
- cut بدون فریم تکراری/سیاه؛ درفت A/V ≤ ۴۰ms بعد از ۵ دقیقه.
- بدون kill در ۱۵ دقیقه و ۳ بار background/foreground؛ افت fps حرارتی ≤ ۱۵٪.
- ماتریس کامل (سنجه‌ها، صحنه‌های S1–S5، موتورهای A–E): گزارش تحقیق، بخش «برنامه‌ی اندازه‌گیری».

## ۷. ریسک‌های شناخته‌شده
WebKit 193449 (pool دیکودر iOS)، 283448/284039 (rVFC)، 301824، 302714 و mediabunny #223 (jitter دیکود Worker در Safari)، 279891 (سوسوی سبز پس از `close()`)، mediabunny #573 (`flush()` در Android)، #567 (حافظه‌ی `VideoSampleSink`). `importExternalTexture` روی iOS فقط از 26 و باگ‌دار است؛ مسیر WebGL با copy می‌ماند.
