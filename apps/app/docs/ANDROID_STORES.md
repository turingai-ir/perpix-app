# Publishing on Cafe Bazaar and Myket

Rules read on 2026-12-23 from [Bazaar](https://developers.cafebazaar.ir/fa/app-publish-guidelines/rules) and [Myket](https://myket.ir/docs/publishing-rules/). Read them again before each first submission: both change without notice.

## Builds

| Command | File | For |
|---|---|---|
| `pnpm --filter perpix-app android:release` | `app-release.apk` | our website |
| `pnpm --filter perpix-app android:bazaar` | `perpix-bazaar-release.apk` | Bazaar |
| `pnpm --filter perpix-app android:myket` | `perpix-myket-release.apk` | Myket |

**Never upload the website's APK to a store.** It sells through the bank and offers its own updates, and both are grounds for removal.

All builds share one package name and one key, so one installs over another.

## What a store build changes

`VITE_APP_STORE` is read only by `src/shared/lib/app-store.ts`.

| Rule | Store build |
|---|---|
| Digital goods are sold only through the store's own payment, with no link to buy elsewhere ([Bazaar](https://developers.cafebazaar.ir/fa/app-publish-guidelines/rules/payment), [Myket](https://myket.ir/docs/publishing-rules/publishing/payments-and-sales)) | Nothing is sold: plans, wallet charge and `/checkout` are gone |
| Updates come only from the store ([Bazaar](https://developers.cafebazaar.ir/fa/app-publish-guidelines/rules/security), [Myket](https://myket.ir/docs/publishing-rules/publishing/app-performance)) | `android.json` is not read |
| No service through messengers (Myket) | Support is an email address |
| Data collection must be disclosed ([Bazaar](https://developers.cafebazaar.ir/fa/app-publish-guidelines/rules/privacy)) | Clarity session recording is off, because the privacy policy does not name it |
| Trademarks need permission; no VPN talk | The API section, built around other products' names, is gone |

In every Android build the privacy policy and terms open inside the app, and are offered before the phone number is sent. Their text is `pages.legal` in `fa.json`, copied from perpixai.ir on 2026-12-23. **Change both places together.**

Test: start the dev server with `VITE_APP_STORE=bazaar`, then run `src/features/legal/_tests/store-build.spec.ts` with the same variable.

## To sell inside a store build

Not built yet. It needs a decision on price, since the stores keep 15% (30% above 10 billion rials a year):

- Bazaar requires a product to cost no more in the app than on our website.
- Myket requires equal prices across stores.
- Myket has no subscription product; a plan would be a one-time purchase.
- Products are fixed items, so wallet charge becomes a few fixed packages.

Work: products in both panels, a native billing plugin, and a backend endpoint that verifies the purchase token with the store before it credits the wallet or starts the plan.

## Before submitting

- [ ] Developer account with identity documents; a company also proves it owns the perpixai.ir domain.
- [ ] Ask each store, in writing, which licences an AI image and video app needs (digital content ID, SATRA).
- [ ] Permission for, or removal of, other companies' names and logos in the model list.
- [ ] A test account with some balance, given in the reviewer's note. Say there that this version sells nothing.
- [ ] Icon 512×512, square, no rounded corners or shadow; same icon and name as the installed app.
- [ ] At least three screenshots, 16:9 or 9:16, suitable for all ages, no other store's name.
- [ ] No "تخفیف", "جایزه", "فروش ویژه", "بهترین" and no other product's name in the listing.

### Listing draft

**نام:** PerPix

**توضیح:** پرپیکس دستیار ساخت عکس و ویدیو با هوش مصنوعی است. ایده‌ات را به فارسی بنویس یا یک عکس بده تا تصویر یا ویدیوی تازه بسازی. در استودیو می‌توانی ویدیو را برش بزنی، متن و زیرنویس فارسی اضافه کنی و خروجی را در گوشی ذخیره یا هم‌رسانی کنی. برای استفاده به اینترنت و ثبت‌نام با شمارهٔ موبایل نیاز داری. ساخت محتوا از موجودی حساب کم می‌کند و بعضی مدل‌ها فقط با اشتراک باز می‌شوند. در این نسخه خرید داخل برنامه فعال نیست. اندروید ۸ یا بالاتر لازم است.
