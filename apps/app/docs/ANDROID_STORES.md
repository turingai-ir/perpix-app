# Publishing on Cafe Bazaar and Myket

Rules read on 2026-12-23 from [Bazaar](https://developers.cafebazaar.ir/fa/app-publish-guidelines/rules) and [Myket](https://myket.ir/docs/publishing-rules/). Read them again before each first submission: both change without notice.

## Builds

| Command | File | For |
|---|---|---|
| `pnpm --filter perpix-app android:release` | `app-release.apk` | our website |
| `pnpm --filter perpix-app android:bazaar` | `perpix-bazaar-release.apk` | Bazaar |
| `pnpm --filter perpix-app android:myket` | `perpix-myket-release.apk` | Myket |

**Never upload the website's APK to a store.** It sells through the bank and offers its own updates, and both are grounds for removal.

All three are the studio edition: the studio, the gallery and the settings ([EDITIONS.md](./EDITIONS.md)).

All builds share one package name and one key, so one installs over another.

## What a store build changes

`VITE_APP_STORE` picks the files behind `#sales*`, so the pages that sell are not in the APK, and `src/shared/lib/app-store.ts` reads it to hide the buttons that led there.

| Rule | Store build |
|---|---|
| Digital goods are sold only through the store's own payment, with no link to buy elsewhere ([Bazaar](https://developers.cafebazaar.ir/fa/app-publish-guidelines/rules/payment), [Myket](https://myket.ir/docs/publishing-rules/publishing/payments-and-sales)) | Nothing is sold: plans, wallet charge, `/checkout` and `/payment/verify` are gone |
| Updates come only from the store ([Bazaar](https://developers.cafebazaar.ir/fa/app-publish-guidelines/rules/security), [Myket](https://myket.ir/docs/publishing-rules/publishing/app-performance)) | `android.json` is not read |
| No service through messengers (Myket) | Support is an email address |
| Data collection must be disclosed ([Bazaar](https://developers.cafebazaar.ir/fa/app-publish-guidelines/rules/privacy)) | Clarity session recording is off, because the privacy policy does not name it |

In every Android build the privacy policy and terms open inside the app, and are offered before the phone number is sent. Their text is `pages.legal` in `fa.json`, copied from perpixai.ir on 2026-12-23. **Change both places together.**

Test: start the dev server with `VITE_APP_STORE=bazaar`, then run `src/features/legal/_tests/store-build.spec.ts` and `src/app/edition/_tests/studio-edition.spec.ts` with the same variable.

## To sell inside a store build

Not built yet. It needs a decision on price, since the stores keep 15% (30% above 10 billion rials a year):

- Bazaar requires a product to cost no more in the app than on our website.
- Myket requires equal prices across stores.
- Myket has no subscription product; a plan would be a one-time purchase.
- Products are fixed items, so wallet charge becomes a few fixed packages.

Work: products in both panels, a native billing plugin in place of `src/app/edition/sales/none.ts`, and a backend endpoint that verifies the purchase token with the store before it credits the wallet or starts the plan.

## Before submitting

- [ ] Developer account with identity documents; a company also proves it owns the perpixai.ir domain.
- [ ] Ask each store, in writing, which licences a video editing app needs (digital content ID, SATRA).
- [ ] Permission for, or removal of, any other company's name or logo still shown in the studio.
- [ ] A test account with some balance, given in the reviewer's note. Say there that this version sells nothing.
- [ ] Icon 512×512, square, no rounded corners or shadow; same icon and name as the installed app.
- [ ] At least three screenshots, 16:9 or 9:16, suitable for all ages, no other store's name.
- [ ] No "تخفیف", "جایزه", "فروش ویژه", "بهترین" and no other product's name in the listing.

### Listing draft

**نام:** PerPix

**توضیح:** پرپیکس استودیوی ساخت و ویرایش ویدیو در گوشی است. ویدیو را برش بزن، متن و زیرنویس فارسی اضافه کن و خروجی را در گوشی ذخیره یا هم‌رسانی کن. فایل‌هایت در گالری برنامه کنار هم می‌مانند. برای استفاده به اینترنت و ثبت‌نام با شمارهٔ موبایل نیاز داری. بعضی امکانات سقف استفاده دارند. در این نسخه خرید داخل برنامه فعال نیست. اندروید ۸ یا بالاتر لازم است.
