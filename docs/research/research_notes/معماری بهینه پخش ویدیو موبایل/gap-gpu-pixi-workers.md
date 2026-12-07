# GPU rendering in Web Workers on mobile and PixiJS v8 (evidence-gap closure)

Note: fetch tool returns summarised page content, so quotes are as relayed by the fetcher; items marked [search-only] came from search-result summaries and were not opened as full pages.

## 1. Safari WebGL on OffscreenCanvas in Workers: versions and WebKit bugs

### Takeaway
Safari 16.4 shipped OffscreenCanvas with 2D only (getContext("webgl2") returns null in a worker). WebGL-in-workers arrived with Safari 17 but, per WebKit maintainers, only on OS 17 / macOS 14 and later (OS-gated, not purely Safari-version-gated). Several worker-specific WebGL bugs were fixed in 2024; one VideoFrame-in-worker flicker bug is still open.

### Cited Findings
- Safari 16.4: "we've added Offscreen Canvas support for 2D operations"; "Support for 3D in Offscreen Canvas is in development" — [WebKit blog, Safari 16.4](https://webkit.org/blog/13966/webkit-features-in-safari-16-4/)
- Bug 253431 (RESOLVED FIXED): Safari 16.4 shipped 2D-only OffscreenCanvas, so getContext("webgl2") returned null in a worker and broke Construct 3 content; Dean Jackson: "WebGL support in OffscreenCanvas is coming in a future release". A Safari quirk disabled OffscreenCanvas for C3 on affected versions; follow-up bug 263010 removes it as "not needed in Safari 17 and later". Related duplicate: 254071 "Support OffscreenCanvas for WebGL" — [bug 253431](https://bugs.webkit.org/show_bug.cgi?id=253431)
- Safari 17 shipped WebGL on OffscreenCanvas, with a WebKit maintainer stating it requires macOS Sonoma / iPadOS 17 / iOS 17; a commenter reported Safari 17.1 on macOS 13 Ventura lacks WebGL in workers; developers complained release notes do not mention the OS gate [search-only summary of bugs 254071/266825 threads] — [bug 254071 mailing-list post](https://lists.webkit.org/pipermail/webkit-unassigned/2023-October/1126677.html), [bug 266825](https://bugs.webkit.org/show_bug.cgi?id=266825)
- Bug 266825 (RESOLVED FIXED): WebGL worked in a worker but getContext('webgl') returned false in a sub-worker on Safari 17; committed 2024-01-08, Kimmo Kinnunen noted "WebGL in workers should only work on macOS 14 Sonoma"; confirmed fixed in Safari Technology Preview 188 (Feb 2024) — [bug 266825](https://bugs.webkit.org/show_bug.cgi?id=266825)
- Bug 274769 (RESOLVED FIXED, reported 2024-05-28): "WebGL context loss does not work in workers"; fix landed as 279694@main (2024-06-04) — [bug 274769](https://bugs.webkit.org/show_bug.cgi?id=274769)
- Bug 264683 (closed as duplicate of 264684, which is RESOLVED FIXED): on iOS/iPadOS 17.0.3 getting any WebGL context logged "context lost"; not worker-specific — [bug 264683](https://bugs.webkit.org/show_bug.cgi?id=264683). Bug 261331 [search-only]: iPadOS 17 beta context loss after backgrounding; reporters said far more frequent on iOS 16.7 — [bug 261331](https://bugs.webkit.org/show_bug.cgi?id=261331). Safari 17.1 release notes mention a fix for unnecessary "WebGL: context lost" errors after backgrounding on iPadOS [search-only] — [Safari 17.1 notes](https://developer.apple.com/documentation/safari-release-notes/safari-17_1-release-notes.md)
- Bug 282073 [search-only, not opened]: 2024 regression, four OffscreenCanvas context-lost conformance tests failing on iOS — [bug 282073](https://bugs.webkit.org/show_bug.cgi?id=282073). Bug 272327 [search-only]: OffscreenCanvas shows one frame then loses it with nested workers — [bug 272327](https://bugs.webkit.org/show_bug.cgi?id=272327). Bug 309828 [search-only]: March 2026 crash in transferToImageBitmap after navigation with lost context, committed — [bug 309828](https://bugs.webkit.org/show_bug.cgi?id=309828)
- MDN: OffscreenCanvas getContext is available in Web Workers; webgl/webgl2 contexts only where implemented — [MDN](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas/getContext) (compat table did not load, so per-version Safari data not obtained from MDN)

### Inferences
- Practical floor for worker WebGL on iOS is iOS 17.x (with fixes in 17.x/early 2024 builds); iOS 16.4–16.7 is 2D-only in workers. Always feature-detect inside the worker (getContext result), not via typeof OffscreenCanvas.
- No evidence found of a "multiple workers each with a WebGL context" failure; use a single render worker as a conservative design.

### Gaps
- Official release notes for Safari 17.0–17.6, 18.x and 26 were not read for explicit OffscreenCanvas-WebGL entries (only 16.4 and 26.0 blog posts and search summaries). Safari 26.0 blog post does not mention OffscreenCanvas or WebGL workers.
- Bug 253431 itself did not name a precise fix version beyond "Safari 16" product field.
- No bug found specifically for "multiple workers" WebGL failures; bugs 264683/274769/282073 not confirmed as that.

## 2. Safari 26 WebGPU, "Partial" status, Android Chrome requirements

### Takeaway
Safari 26.0 ships WebGPU on macOS/iOS/iPadOS/visionOS. Caniuse marks desktop Safari "Partial" but iOS Safari "Supported"; the page does not explain what is partial. Chrome on Android needs Chrome 121+ and Android 12+ on ARM/Qualcomm/Intel GPUs (Imagination GPUs need Android 16+, Chrome 139+).

### Cited Findings
- "WebGPU … is now shipping in Safari 26.0 for macOS, iOS, iPadOS, and visionOS"; "supersedes WebGL … preferred for new sites"; no mention of workers, limits or OffscreenCanvas — [WebKit blog, Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)
- caniuse: desktop Safari 26.0 through TP shown partial (17.4–18.7 disabled by default); Safari iOS fully supported 26.0+; Chrome Android 158 supported; caniuse page does not state why Partial — [caniuse WebGPU](https://caniuse.com/webgpu)
- gpuweb Implementation Status: Chromium Android supported on ARM/Qualcomm/Intel with Android 12+ since Chrome 121, Imagination with Android 16+ since 139, Samsung Xclipse TBD; Safari "supported on macOS, iOS/iPadOS, visionOS 26, enabled by default" — [gpuweb wiki](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status)
- Chrome docs: "Chrome 121 or greater on Android", GPU blocklists exist — [developer.chrome.com](https://developer.chrome.com/docs/web-platform/webgpu/troubleshooting-tips)

### Inferences
- Android Chrome WebGPU coverage is device-limited (Android 12+, specific GPU vendors), so WebGL2 fallback remains necessary.

### Gaps
- Reason for caniuse "Partial", Safari-specific WebGPU limits, importExternalTexture status in Safari, and WebGPU-in-workers support on Safari were not found (the gpuweb status page was truncated before those rows).

## 3. Getting VideoFrames onto GPU textures

### Takeaway
Little primary evidence found on zero-copy. What is confirmed: texImage2D(VideoFrame) is exercised on Safari and has a known frame-close-timing flicker bug in workers; PixiJS accepts VideoFrame as a texture resource and passes it straight to texImage2D/texSubImage2D.

### Cited Findings
- WebKit bug 279891 (NEW, unassigned, Safari 18; also reported on 17.5): green flickering when drawing VideoFrames to WebGL canvas in a Worker on Intel Macs (not M1); only occurs when VideoFrame.close() is called, avoided by closing only the previous frame; maintainer says close-before-upload-completes is plausible — [bug 279891](https://bugs.webkit.org/show_bug.cgi?id=279891)
- Mozilla bug 1884282 (Firefox bug thread): a texImage2D-based capture workaround failed on Chrome Android stable while a VideoFrame-constructor approach worked [search-only] — [bug 1884282](https://bugzilla.mozilla.org/show_bug.cgi?id=1884282)
- Pixi's GL uploader passes `source.resource` as TexImageSource to texImage2D/texSubImage2D (no VideoFrame special-casing, no pixelStorei/premultiply handling in that file) — [glUploadImageResource.ts](https://raw.githubusercontent.com/pixijs/pixijs/dev/src/rendering/renderers/gl/texture/uploaders/glUploadImageResource.ts)

### Inferences
- Safest pattern in a worker: keep the previous VideoFrame open until the next upload has been issued, then close it.

### Gaps
- Android Chrome "decoder-produced VideoFrame can be drawn only once" bug: not found (searched; only loosely related results). Unverified.
- Zero-copy behaviour of texImage2D(VideoFrame) on Chrome Android/Safari, ImageBitmap vs canvas copy costs, and WebGPU copyExternalImageToTexture/importExternalTexture constraints: not found.

## 4. PixiJS v8: workers, textures, video, context loss, bundle, React, text

### Takeaway
Pixi v8 officially supports workers via DOMAdapter.set(WebWorkerAdapter) with a transferred OffscreenCanvas. ImageSource accepts ImageBitmap/VideoFrame; CanvasSource accepts OffscreenCanvas; VideoSource is HTMLVideoElement-only (not usable in workers). Pixi does not close ImageBitmap/VideoFrame on destroy.

### Cited Findings
- Worker usage: "Web Workers can't access the DOM, so PixiJS uses OffscreenCanvas"; transfer with canvas.transferControlToOffscreen(); in worker `import { Application, DOMAdapter, WebWorkerAdapter } from 'pixi.js'; DOMAdapter.set(WebWorkerAdapter)` before creating anything. The page does not mention a `pixi.js/webworker` subpath — [Pixi environments guide](https://pixijs.com/8.x/guides/concepts/environments)
- WebWorkerAdapter provides createCanvas (OffscreenCanvas), createImage, getFontFaceSet (worker global `fonts` if available), fetch, getBaseUrl, parseXML via @xmldom/xmldom — [WebWorkerAdapter.ts](https://raw.githubusercontent.com/pixijs/pixijs/dev/src/environment-webworker/WebWorkerAdapter.ts)
- ImageSource resource union: ImageBitmap, HTMLCanvasElement, OffscreenCanvas, ICanvas, VideoFrame, HTMLImageElement, HTMLVideoElement; its test() matches only HTMLImageElement, ImageBitmap, VideoFrame; autoGarbageCollect true — [ImageSource.ts](https://raw.githubusercontent.com/pixijs/pixijs/dev/src/rendering/renderers/shared/texture/sources/ImageSource.ts)
- CanvasSource.test() accepts HTMLCanvasElement or OffscreenCanvas; creates canvas via DOMAdapter if none given — [CanvasSource.ts](https://raw.githubusercontent.com/pixijs/pixijs/dev/src/rendering/renderers/shared/texture/sources/CanvasSource.ts)
- VideoSource: resource is HTMLVideoElement only; options autoLoad (true), autoPlay (true), updateFPS (0 = every render/video frame; >0 throttles ~1000/updateFPS ms scaled by playbackRate); uses requestVideoFrameCallback when autoUpdate, playing, updateFPS 0 and supported, else Ticker.shared; destroy pauses, clears src and calls load() — [VideoSource.ts](https://raw.githubusercontent.com/pixijs/pixijs/dev/src/rendering/renderers/shared/texture/sources/VideoSource.ts)
- Per-frame update: TextureSource.update() re-reads resource size and emits 'update' (re-upload) or 'change' if size changed; `resource` is a plain field, so assigning a new VideoFrame/ImageBitmap then calling source.update() is the swap path (inference from code) — [TextureSource.ts](https://raw.githubusercontent.com/pixijs/pixijs/dev/src/rendering/renderers/shared/texture/sources/TextureSource.ts)
- Destroy semantics: destroy() sets destroyed, unloads GPU data, emits 'destroy', sets resource=null, removes listeners; never calls close() on ImageBitmap/VideoFrame (caller must close them). unload() frees GPU data but keeps resource for re-upload — [TextureSource.ts](https://raw.githubusercontent.com/pixijs/pixijs/dev/src/rendering/renderers/shared/texture/sources/TextureSource.ts)
- Context loss: GlContextSystem listens for webglcontextlost (preventDefault; auto-restore only for self-forced loss) and webglcontextrestored (re-query extensions, emit `contextChange` runner so systems recreate resources); on real losses restoration relies on the browser firing restored — [GlContextSystem.ts](https://raw.githubusercontent.com/pixijs/pixijs/dev/src/rendering/renderers/gl/context/GlContextSystem.ts)
- Bundle: v8 is a single package with better tree-shaking; manual imports and `manageImports: false` allow trimming — [v8 launch post](https://pixijs.com/blog/pixi-v8-launches) and [migration guide](https://pixijs.com/8.x/guides/migrations/v8) [search-only]. SourceForge mirror lists full pixi.min.js v8.12.0 at 691.1 kB (not tree-shaken, not gzip) — [mirror](https://www.sourceforge.net/projects/pixijs.mirror/files/v8.12.0) [search-only]
- @pixi/react: GitHub README lists "PixiJS v8 support", "React v19 support", install pixi.js@^8.2.6, uses extend() with pixi-prefixed JSX; README shows no maintenance statement (repo: 1,271 commits, 32 open issues, 15 open PRs) — [pixi-react](https://github.com/pixijs/pixi-react)
- RTL letterSpacing: only a PixiJS v6.1.1 issue ("letterSpacing != 0 cause the rtl text to flip") found; no v8-specific issue found — [mirror](https://lightrun.com/answers/pixijs-pixijs-text-letterspacing--0-cause-the-rtl-text-to-flip) [search-only]; PR #7748 on Canvas2D letterSpacing — [PR](https://github.com/pixijs/pixijs/pull/7748) [search-only]

### Inferences
- Video in a worker requires decoding with WebCodecs and feeding VideoFrame/ImageBitmap into ImageSource (VideoSource cannot be used since HTMLVideoElement does not exist in workers).
- Pixi Text uses Canvas2D (browser shaping), so Arabic/Persian joining is the browser's; letterSpacing > 0 may break joining (browser behaviour, WebKit bug title "Letter spacing shouldn't break Arabic words" [search-only]) — keep letterSpacing 0 for RTL.

### Gaps
- No measured minimal tree-shaken v8 bundle size (bundlephobia/npm not reachable; npm returned 403).
- @pixi/react latest version/date and maintenance status not verified.
- Pixi text docs (Text/BitmapText/SplitText) and v8 RTL status not read; `render-on-demand` docs not read; "pixi.js/webworker" subpath unverified.
- Whether WebGPU renderer in Pixi works in workers not checked.

## 5. Canvas 2D on Safari

### Takeaway
Little confirmed; MDN indicates ctx.filter is not Baseline (limited availability) but the table for Safari did not load.

### Cited Findings
- MDN marks CanvasRenderingContext2D.filter "Limited availability" (not Baseline) — [MDN filter](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/filter)
- WebWorkerAdapter reads `fonts` from the worker global if available (implying FontFaceSet-in-worker is optional) — [WebWorkerAdapter.ts](https://raw.githubusercontent.com/pixijs/pixijs/dev/src/environment-webworker/WebWorkerAdapter.ts)

### Inferences
- Feature-detect `'filter' in ctx` (MDN-suggested) and have a fallback.

### Gaps
- Safari version support for ctx.filter, shadowBlur performance, FontFace/document.fonts in Workers on Safari, and RTL direction/textAlign in OffscreenCanvas on Safari: not found.
