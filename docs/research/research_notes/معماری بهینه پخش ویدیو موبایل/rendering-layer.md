# Rendering layer options for a mobile-first browser video editor canvas

Research depth: limited (about 14 tool calls, search snippets plus two page fetches). Date of notes: 2026-12-07. Many items below are NOT verified from primary sources; each is flagged. No device benchmarks with real device/OS numbers for the 30-60fps compositing use case were found.

## 1. OffscreenCanvas in Workers (WebGL2/WebGPU) on iOS Safari 16.4-26 and Android Chrome

### Takeaway
Safari shipped worker rAF in 16.4 but OffscreenCanvas initially supported only the 2D context; WebGL-in-worker arrived later and had version-dependent gaps and bugs through at least 17.x. Treat worker rendering on iOS as something to feature-detect inside the worker and keep an on-main-thread fallback for.

### Cited Findings
- Safari 16.4 (2023-03-27) added requestAnimationFrame in workers — [web-features explorer](https://web-platform-dx.github.io/web-features-explorer/features/request-animation-frame-workers); [MDN](https://developer.mozilla.org/docs/Web/API/DedicatedWorkerGlobalScope/requestAnimationFrame)
- WebKit bug 253431: Safari 16.4 shipped only a partial OffscreenCanvas (2D only); `getContext("webgl2")` in a worker returned null in the Safari TP; bug closed after a patch landed on safari-7615-branch (March 2023). The shipped version containing the fix was not confirmed — [WebKit Bugzilla 253431](https://www2.webkit.org/show_bug.cgi?id=253431)
- A later WebKit bug states WebGL in Workers works on Safari 17.1 on macOS Sonoma but not on 17.1 on Ventura (OS-dependent) — [WebKit Bugzilla search result list](https://bugs.webkit.org/show_bug.cgi?id=263010) (exact bug text not re-read; snippet-level)
- A 2024 WebKit report (bug 274300/274301) says rendering to OffscreenCanvas fails on macOS Safari and iOS Safari 17.4.1 in one multi-worker scenario; resolution not confirmed — [WebKit Bugzilla 274301](https://bugs.webkit.org/show_bug.cgi?id=274301)
- iOS/iPadOS 17 had "WebGL: context lost" errors on load/backgrounding/device lock (bug 264684, forum threads); a Safari 17.1 release note reportedly fixed unnecessary "context lost" errors but a Unity developer said it was not fixed for them — [WebKit Bugzilla 264684](https://bugs.webkit.org/show_bug.cgi?id=264684); [Apple forums](https://developer.apple.com/forums/thread/737042); [Unity forum](https://discussions.unity.com/t/webgl-context-lost-ios-17-safari/930432)
- A WebKit bug records offscreencanvas context-lost worker tests (WebGL 1 and 2) failing on iOS after a specific commit (test regression, not a confirmed shipped bug) — [WebKit Bugzilla 282073](https://bugs.webkit.org/show_bug.cgi?id=282073)
- The PixiJS worker pattern is: main thread `transferControlToOffscreen()`, post canvas to worker, worker calls `DOMAdapter.set(WebWorkerAdapter)` before anything else and `app.init({canvas})` — [PixiJS environments guide](https://pixijs.com/8.x/guides/concepts/environments)

### Inferences
- Because Safari behaviour was OS-version dependent and bug-prone, a worker-render path must be capability-probed (create a WebGL2 context in the worker, test a draw + readback) and fall back to main-thread rendering.
- Context loss on iOS (backgrounding, memory pressure) must be handled by rebuilding all GPU resources from the scene description; this is cheap only if the scene model is the single source of truth.

### Gaps
- No primary source on current (iOS 18/26) OffscreenCanvas WebGL2 stability in workers; transferControlToOffscreen resize quirks; Android Chrome worker WebGL2 stability; WebGPU-in-worker on iOS. Not researched.
- rAF-in-worker behaviour when tab is backgrounded or when the canvas is transferred (frame pacing vs main-thread rAF on Safari) not verified.

## 2. Uploading video to the GPU (texImage2D / copyExternalImageToTexture / importExternalTexture)

### Takeaway
iOS Safari has a long history of slow or regressed video-to-texture paths (HW path falling back to SW conversion); sources are mostly 2014-2022 and are partly outdated. No current numbers for VideoFrame uploads were found.

### Cited Findings
- iOS 14 beta regression: video->texImage2D failed the HW path and fell back to software conversion — [WebKit Bugzilla 216250](https://bugs.webkit.org/show_bug.cgi?id=216250) (OUTDATED, 2020)
- iOS 15.0 repro: render loop about 60 ms with hangs vs 4.2 ms on iOS 14.6 — WebKit Bugzilla (same search results; bug id not confirmed) (OUTDATED)
- getUserMedia video on iPhone 12 Pro: texImage2D from HTMLVideoElement 6.904 ms vs 0.401 ms from an ArrayBufferView — [WebKit Bugzilla 226830](https://bugs.webkit.org/show_bug.cgi?id=226830) (OUTDATED, camera stream, not file playback)
- iOS ImageBitmap route reported slower than direct texImage2D from video element (multiple copies) — WebKit Bugzilla results, specific bug not pinned down (OUTDATED)
- WebKit bug 277603 describes a video texture caching issue where uploads are skipped even though the frame changed — [WebKit Bugzilla 277603](https://bugs.webkit.org/show_bug.cgi?id=277603)
- requestVideoFrameCallback fires when a frame is presented to the compositor; re-register each time — [web.dev rVFC](https://web.dev/articles/requestvideoframecallback-rvfc); [MDN](https://developer.mozilla.org/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback)
- luma.gl docs: a VideoFrame must remain open until draw binding resolves; closing too early is a risk — [luma.gl video textures](https://luma.gl/docs/api-guide/gpu/video-textures)

### Inferences
- Plan to benchmark VideoFrame-to-WebGL2 and HTMLVideoElement-to-WebGL2 separately on a mid-range Android and an iPhone before committing; keep VideoFrame lifetime management explicit (close after upload).

### Gaps
- Not found: zero-copy availability for VideoFrame on iOS vs Android, importExternalTexture behaviour/cost, premultiplied alpha pitfalls, BT.709 limited vs full range handling, HDR/10-bit handling. No primary-source numbers.

## 3. PixiJS v8 specifics

### Takeaway
Pixi v8 officially supports workers via WebWorkerAdapter and tree-shaking is improved, but I could not verify VideoFrame handling in VideoSource, mobile perf reports, or RTL text correctness from primary sources.

### Cited Findings
- Worker support through `DOMAdapter` + `WebWorkerAdapter`; adapter must be set before init; canvas is an OffscreenCanvas — [PixiJS environments guide](https://pixijs.com/8.x/guides/concepts/environments)
- In workers, DOMContainer and AccessibilitySystem do not work; use `DOMAdapter.get()` rather than `document`/`Image` — third-party skill summaries of pixijs-skills, not official docs: [skillselion summary](https://skillselion.com/skills/pixijs/pixijs-skills/pixijs-environments)
- v8 launched a single `pixi.js` package with better tree shaking; extensions can be opted out via `manageImports: false` — [v8 launch post](https://pixijs.com/blog/pixi-v8-launches); [v8 migration guide](https://pixijs.com/8.x/guides/migrations/v8); tree shaking further improved in [8.16.0](https://pixijs.com/blog/8.16.0)
- Full minified bundle for v8.12.0 is about 691 kB uncompressed (not gzipped) — [SourceForge mirror listing](https://www.sourceforge.net/projects/pixijs.mirror/files/v8.12.0)
- PixiJS 8.13 texture docs list VideoFrame among accepted sources — [tessl docs mirror, 3rd party](https://tessl.io/registry/tessl/npm-pixi.js/8.13.0/files/docs/textures.md)
- Pixi v8 Text issues: letterSpacing > 0 flips RTL text (issue on GitHub, v7 era PR #7748 about ligature-heavy languages) — [lightrun mirror](https://lightrun.com/answers/pixijs-pixijs-text-letterspacing--0-cause-the-rtl-text-to-flip); [PR 7748](https://github.com/pixijs/pixijs/pull/7748)
- v8 MSDF bitmap text reported lower quality than v7 (issue, mirrored) and v8.17.0 notes improved parity of Text/BitmapText/HTMLText — [PixiJS 8.17 notes via blog index](https://pixijs.com/blog/tags/text)
- Pixi's own docs mention a pixi-react v8 release — [pixi react v8 live](https://pixijs.com/blog/pixi-react-v8-live) (details not read)

### Inferences
- Pixi's Text path is Canvas2D-to-texture, so correct Arabic shaping depends on the browser's Canvas2D text engine, not Pixi; letterSpacing and per-character animation (SplitText) are the risk points for Persian.

### Gaps
- Not verified: VideoSource handling of VideoFrame, texture destroy semantics, render-on-demand behaviour, filter cost on mobile, any iOS/Android mobile perf reports, minimal gzipped bundle, @pixi/react maturity.

## 4. WebGPU availability on mobile (late 2026)

### Takeaway
WebGPU is shipped in iOS 26 Safari and Android Chrome 121+ (with hardware constraints), but the caniuse page marks Safari 26.x as partial; use it as an optional upgrade path, not the sole primary path.

### Cited Findings
- "WebGPU is available in macOS Tahoe 26, iOS 26, iPadOS 26, and visionOS 26" — [web.dev](https://web.dev/blog/webgpu-supported-major-browsers)
- "Support for Android was added in Chrome version 121 for devices running at least Android 12, and with Qualcomm/ARM GPUs" — [web.dev](https://web.dev/blog/webgpu-supported-major-browsers)
- Firefox on Android: "in progress" per web.dev — same source
- caniuse lists Safari 26.0-26.2 as "Partial support" (reason not read) — [caniuse](https://caniuse.com/webgpu)

### Inferences
- iOS devices on iOS 15-25 (still common) and Android devices outside Android 12+/Qualcomm/ARM (e.g. other GPUs) lack WebGPU, so WebGL2 remains a required baseline, especially for a user base that may skew toward older/mid-range phones.

### Gaps
- What "partial" means on caniuse for Safari 26; WebGPU context loss/device-lost behaviour on mobile; WebGPU in workers on iOS; VideoFrame import support on iOS WebGPU.

## 5. Text and Persian/Arabic rendering on GPU

### Takeaway
Canvas2D-to-texture is the safe path for correct Persian shaping because the browser text engine does shaping; MSDF requires a separate shaper (HarfBuzz-class) producing glyph IDs and an atlas keyed by glyph IDs, not by characters.

### Cited Findings
- Canvas2D draws strings, not glyph IDs, so glyph-level MSDF needs its own shaping step — [atom/xray issue 20](https://github.com/atom/xray/issues/20)
- Arabic lam-alef is a mandatory ligature via `rlig` — [Microsoft Arabic typography](https://learn.microsoft.com/en-us/typography/script-development/arabic)
- `text-shaper` (pure TS) offers shaping, Arabic support and an MSDF atlas builder — [text-shaper README](https://cdn.jsdelivr.net/npm/text-shaper@0.1.22/README.md) (self-description, not independently tested)
- `bidi-shaper` returns presentation forms for whole strings, which fits poorly with glyph-ID MSDF (my reading of its README) — [bidi-shaper](https://app.unpkg.com/bidi-shaper@0.1.2/files/README.md)
- Canvas2D `ctx.filter` is reportedly unsupported on iOS Safari (forum report, may be outdated) — [Babylon.js forum](https://forum.babylonjs.com/t/blurring-texture-using-dynamictexture-not-working-on-iphone/32557)
- WebKit bug: shadow blur becomes very slow when the canvas is scaled down sharply — [WebKit Bugzilla 120346](https://www2.webkit.org/show_bug.cgi?id=120346); shadowBlur is supported on iOS Safari — [caniuse](https://caniuse.com/mdn-api_canvasrenderingcontext2d_shadowblur)

### Inferences
- Rasterise each caption word/line once to an atlas/texture via Canvas2D (including shadows/strokes, baked once), then animate transforms/opacity on the GPU; avoid per-frame shadowBlur.
- Per-letter animation of Arabic script breaks joining if text is split per character; animate per word or per shaped cluster.

### Gaps
- No measured shadowBlur/filter cost on iOS or Android devices; no verified account of how commercial caption editors handle Persian; HTML-in-canvas (drawElement / html-in-canvas proposal) status not researched.

## 6. Preview/export parity (single scene description, WebCodecs VideoEncoder)

### Takeaway
Diffusion Studio moved from Pixi.js (v1) to a custom Canvas 2D renderer in v2 (Feb 2025), using WebCodecs for decode/encode; this is evidence that a Canvas2D compositor can serve both preview and export.

### Cited Findings
- Diffusion Studio v2.x (released 2025-02-01) removed Pixi.js and introduced a custom Canvas 2D renderer; README says WebCodecs for decode/encode and frames painted via Canvas 2D — [@diffusionstudio/core on npm](https://npmjs.com/package/%40diffusionstudio%2Fcore); [Diffusion Studio docs v3](https://docs.diffusion.studio/docs/version-3) (secondary summary of search results; versions conflict between sources)

### Inferences
- Parity is easiest when the renderer is a pure function of (scene, time) with an injected frame source (decoded VideoFrame in export vs video element in preview) and the same draw code; differences to guard against: colour range/matrix conversion, premultiplied alpha, and timing (rVFC vs deterministic frame stepping).

### Gaps
- Not researched: omniclip, OpenCut, Remotion alternatives; encoder-side pitfalls (VideoFrame from canvas timestamps, back-pressure); why Diffusion Studio dropped Pixi.

## 7. Interaction overlay options (Konva/DOM/SVG above a GPU canvas)

### Takeaway
Not researched. Pixi's DOMContainer does not work in workers per a third-party summary, which supports using a DOM/SVG overlay outside the canvas.

### Cited Findings
- See section 3 for the DOMContainer-in-worker limitation (third-party source).

### Inferences
- DOM/SVG handles above the canvas keep accessibility, RTL and hit-testing in the browser and avoid a second canvas; the render canvas can live in a worker without affecting the overlay.

### Gaps
- No sources on Konva vs DOM overlay cost, Konva as renderer on mobile, regl/twgl, CanvasKit, Rive, Lottie, Three.js comparisons.

## 8. Overall comparison and recommendation (inference; weakly sourced)

### Takeaway
A defensible default is a WebGL2 compositor (Pixi v8 WebGL renderer or a thin custom/twgl layer) on the main thread, with Canvas2D text rasterised to atlas textures, DOM/SVG interaction overlay, and the same scene-to-frame function used for export; WebGPU and worker rendering as capability-probed upgrades.

### Cited Findings
- Evidence base: sections 1-6 above. No head-to-head benchmarks of Pixi, raw WebGL2, Canvas2D, Konva, Three.js on mobile were found.

### Inferences
- Pixi v8: pros are worker adapter, WebGPU renderer option, tree shaking; cons are unverified VideoFrame handling, Text via Canvas2D, bundle size unmeasured. Raw WebGL2/regl/twgl: smaller but more custom code. Canvas2D-only (as Diffusion Studio chose): simplest parity and best Arabic text fidelity, but filters/blur and many layers at 60fps on mid-range phones are unverified. Konva: scene-graph for UI, not a video compositor (not researched). Three.js: heavy for 2D (not researched). CanvasKit/Rive/Lottie: not researched.
- Key risks: iOS video upload cost and Safari worker/context-loss bugs; Persian per-letter animation; WebGPU hardware gating.
- A short on-device spike (iPhone and mid-range Android: 1080p video + 3 text layers + caption animation, Canvas2D vs Pixi WebGL2) should decide, since public numbers are missing.

### Gaps
- Everything under "not researched" above; the report writer should present this section as hypothesis, not verified fact.
