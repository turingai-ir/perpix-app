# Gap round 2: PixiJS v8 (worker, uploads, RTL text, context loss)

Checked against pixi.js 8.17.1 sources on unpkg plus pixijs.com docs. No real-device testing.

## 1. PixiJS v8 in a Web Worker on OffscreenCanvas
Verdict: CONFIRMED (setup); UNKNOWN (what breaks).
- Official: `import { Application, DOMAdapter, WebWorkerAdapter } from 'pixi.js'`; call `DOMAdapter.set(WebWorkerAdapter)` before creating anything; main thread does `canvas.transferControlToOffscreen()` and posts it; worker does `app.init({ canvas })`.
- `pixi.js/webworker` IS a real subpath in 8.17.1 exports (`./lib/environment-webworker/webworkerAll.mjs`, side-effect import that registers worker-safe systems; no `types` condition, so TS may need a shim). Docs only show the main-entry import; try the subpath for smaller worker bundles.
- WebWorkerAdapter: createCanvas returns OffscreenCanvas; getFontFaceSet returns `globalThis.fonts`; fetch is global fetch; XML parse uses bundled xmldom.
- Breaks: DOMContainer and AccessibilitySystem (DOM-dependent). Official docs list no Text/filter limits; Text rasterizes via OffscreenCanvas 2D so it should work, but fonts depend on item 3. HTMLText (SVG foreignObject + Image decode) is very likely unusable in a worker (inference).
- Sources: https://pixijs.com/8.x/guides/concepts/environments ; https://unpkg.com/pixi.js@8.17.1/package.json ; https://unpkg.com/pixi.js@8.17.1/lib/environment-webworker/WebWorkerAdapter.mjs

## 2. Per-frame texture upload (VideoFrame / ImageBitmap / OffscreenCanvas)
Verdict: CONFIRMED (types); LIKELY (cost).
- `VideoSource.test()` accepts only HTMLVideoElement. Its autoUpdate/updateFPS (0 = every render, uses requestVideoFrameCallback if supported, else Ticker) do NOT apply to VideoFrame.
- `ImageSource.test()` accepts HTMLImageElement, ImageBitmap, VideoFrame. Upload is a generic texImage2D/texSubImage2D of `source.resource` (no type branching, no premultiply handling in that file); same-size updates use texSubImage2D (no realloc).
- Pattern (inferred, not documented): per frame set `source.resource = newFrame; source.update()` (same dimensions), then `frame.close()` yourself. Pixi will not close VideoFrames/ImageBitmaps. OffscreenCanvas: use a canvas source (not verified in this pass); `source.update()` after each paint.
- Pitfalls: size change forces texImage2D realloc; keep dimensions constant. Each upload is a CPU-GPU copy, so cost scales with pixel count; WebKit texImage2D from VideoFrame may not be zero-copy (unverified).
- Sources: https://unpkg.com/pixi.js@8.17.1/lib/rendering/renderers/shared/texture/sources/VideoSource.mjs ; .../sources/ImageSource.mjs ; .../gl/texture/uploaders/glUploadImageResource.mjs

## 3. Persian/Arabic text in workers and Safari
Verdict: UNKNOWN for Arabic shaping in Safari worker 2D fillText (no primary source found); CONFIRMED that FontFace in workers shipped in WebKit.
- WebKit bug 224178 (FontFace in Workers for OffscreenCanvas) RESOLVED FIXED 2021-04-22; text on OffscreenCanvas is bug 186759.
- Apple forum (Jan 2024): Safari worker failed loading web fonts cross-origin ("same-origin fetch mode"); workaround: `fetch()` the font, `new FontFace(name, arrayBuffer)`, `await load()`, `self.fonts.add(face)`. Fonts served same-origin avoid this. No Apple resolution recorded.
- Pixi Text/BitmapText: Text uses canvas 2D (so shaping = browser 2D text shaping); BitmapText glyph-by-glyph atlases do NOT do Arabic joining; HTMLText needs DOM. No Pixi doc addresses RTL.
- Recommendation: keep captions on Canvas2D via `@perpix/caption-renderer` paintDocument (same engine as export, no shaping divergence), paint to an OffscreenCanvas (or main-thread canvas) and upload as one texture (update only when caption text/style/frame state changes, not every frame). Do not use BitmapText for Persian. Verify on a real iOS 17 device: Arabic shaping in worker fillText and font load timing.
- Sources: https://bugs.webkit.org/show_bug.cgi?id=224178 ; https://developer.apple.com/forums/thread/744099 ; https://bugs.webkit.org/show_bug.cgi?id=186759

## 4. WebGL context loss in Pixi v8
Verdict: CONFIRMED (restore path exists); LIKELY (partial robustness).
- GlContextSystem listens for webglcontextlost (calls preventDefault so the browser may restore) and webglcontextrestored (re-fetches extensions, emits `runners.contextChange` so systems re-upload GPU resources). Textures re-upload from `source.resource`, so any VideoFrame/ImageBitmap you already closed is gone: keep a re-creatable source or repaint after restore.
- Handler does not re-run validateContext/supports flags. Issue history: stencil not reset on loss (fixed v8.1.6); issue #10484 about runners.reset vs contextChange; v7-era reports of sprites/graphics not rendering after real loss. iOS Safari loses context on backgrounding.
- Recommendation: listen for loss/restore yourself, pause playback, on restore re-upload/repaint, and be ready to recreate the Application as a fallback. Test with WEBGL_lose_context.
- Sources: https://unpkg.com/pixi.js@8.17.1/lib/rendering/renderers/gl/context/GlContextSystem.mjs ; https://github.com/pixijs/pixijs/issues/10484 ; https://pixijs.com/blog/8.16.0
