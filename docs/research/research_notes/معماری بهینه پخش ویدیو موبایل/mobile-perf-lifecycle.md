# Mobile-web performance, lifecycle and compatibility for a heavy real-time media editor

Research date: 2026-12-07. About 12 tool calls. Many claims come from search-result summaries of WebKit Bugzilla / Apple forum posts, not full-page reads; these are marked "secondary". Items marked UNVERIFIED are from background knowledge and have no primary source here. Items marked OUTDATED are historical figures.

## Memory: tab-kill thresholds, canvas limits, OPFS quotas, measurement

### Takeaway
iOS kills the WebContent process at a device-dependent soft limit (reported around 1.5 GB on iPhone, somewhat lower on low-RAM models; one 2026 report shows 2048 MB on an iPhone 17 Pro). Canvas memory is separately capped by WebKit (384 MB total in iOS 15-era reports, 4096x4096 per-canvas history). No reliable in-page memory API exists on mobile Safari or Android Chrome, so budget by design and by device tiering.

### Cited Findings
- WebKit developer comment: iPhone WebContent processes have a "soft" limit of about 1.5 GB, after which jetsam may kill them; lower on iPhone models with less RAM. Kills are not deterministic (high-water jetsam depends on system memory pressure). Secondary (search summary of bug threads) — [WebKit 277848](https://bugs.webkit.org/show_bug.cgi?id=277848), [WebKit 279637](https://bugs.webkit.org/show_bug.cgi?id=279637)
- A web photo-editor developer reported Safari often killing the app for lack of RAM, with iPad limits higher than iPhone. Secondary — [WebKit 268816](https://www2.webkit.org/show_bug.cgi?id=268816)
- 2026 reports of a WebContent kill at an "ActiveHard" limit of 2048 MB on an iPhone 17 Pro (12 GB RAM), not seen on iPad. Single user report, not an official statement — [Apple Developer Forums 823061](https://developer.apple.com/forums/thread/823061), [WebKit 312727](https://bugs.webkit.org/show_bug.cgi?id=312727)
- The Safari "reloaded because a problem occurred" notice is shown when the WebContent process hits a memory limit; much of the memory is often JS heap. Secondary — [WebKit bug search results](https://bugs.webkit.org/show_bug.cgi?id=277848)
- iOS Safari console message "Total canvas memory use exceeds the maximum limit (384 MB)" in iOS 15-era reports; earlier versions reported 224 MB (iOS 12). Developer reports, device and version specific — [pqina](https://www.pqina.nl/blog/total-canvas-memory-use-exceeds-the-maximum-limit/), [Apple forums 112218](https://developer.apple.com/forums/thread/112218), [Apple forums 687866](https://developer.apple.com/forums/thread/687866)
- Separate canvas area cap of 16,777,216 pixels ("Canvas area exceeds the maximum limit"), and a historical 4096x4096 iOS cap. A 2024 WebKit bug (marked fixed) proposed raising iOS to 8192x8192; the shipping iOS version was NOT confirmed — [pqina area limit](https://pqina.nl/blog/canvas-area-exceeds-the-maximum-limit/), [WebKit 271002](https://bugs.webkit.org/show_bug.cgi?id=271002), [WebKit 230855](https://bugs.webkit.org/show_bug.cgi?id=230855)
- WebCodecs VideoFrames are large; MDN warns apps can crash with fewer than 100 active frames; frames must be `close()`d promptly, `decodeQueueSize` must be bounded, and some decoders hold the last frames until `flush()` — [MDN Using WebCodecs](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Using_the_WebCodecs_API)
- Storage quotas: Safari browser apps about 60% of disk per origin (80% total); WKWebView-embedded about 15%/20%; Home-Screen web apps use the same 60% as Safari; Chromium 60% per origin, 80% total. OPFS counts against the same quota; `QuotaExceededError` on overflow; eviction removes all origin data at once — [MDN storage quotas](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- Safari 7-day proactive eviction of script-written data (incl. OPFS/IndexedDB) after 7 days of browser use without user interaction, when ITP is on; not applied to other browsers. MDN does not state whether Home-Screen web apps are exempt — [MDN storage quotas](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- `navigator.deviceMemory`: non-standard, secure-context only, not Baseline; value rounded to a power of two and clamped between browser-chosen bounds. MDN fetch did not surface the support table, so Safari absence is UNVERIFIED here (background knowledge: Chromium only) — [MDN deviceMemory](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/deviceMemory)
- `performance.measureUserAgentSpecificMemory()`: requires secure context and cross-origin isolation, experimental, not Baseline; values are not comparable across browsers or versions; available in workers — [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Performance/measureUserAgentSpecificMemory)

### Inferences
- Plan a hard working-set budget well under 1 GB on iPhone (decoded frames + textures + canvases + JS heap), because the 1.5 GB figure is a soft limit that shrinks on low-RAM models and under system pressure.
- Keep total canvas pixels small: reuse one preview canvas and a small pool of offscreen canvases instead of per-layer full-size canvases; set released canvases to width/height 0 (UNVERIFIED technique, widely cited for Safari).
- Since the measurement APIs are gated (cross-origin isolation) or absent on iOS, use `deviceMemory` (where present) plus a measured-performance probe for tiering, and track your own byte accounting of frames/textures.
- Cross-origin isolation (needed for measureUserAgentSpecificMemory and SharedArrayBuffer) would require COOP/COEP headers, which affects third-party embeds.

### Gaps
- Exact current iOS 26 per-process and per-canvas limits: no primary Apple source found.
- Android Chrome renderer kill thresholds on low-RAM devices (e.g. 2 GB Android Go): not found. Android Chrome behaviour on `navigator.deviceMemory` max/min bounds not found.
- Whether OPFS is covered by Safari's 7-day eviction for installed web apps: not confirmed.
- OPFS `estimate()` accuracy / real-world quotas on low-storage phones: not found.

## Adaptive quality, frame-time governors, thermal, battery

### Takeaway
Compute Pressure offers cpu and thermals states with built-in hysteresis, but support is limited (not Baseline) so it can only be an optional signal; the primary governor should be self-measured frame time with hysteresis. Chrome's own team says CPU throttling does not capture mobile GPU or thermal behaviour.

### Cited Findings
- Compute Pressure API: experimental, limited availability, secure context only; sources `"cpu"` and `"thermals"`; states nominal/fair/serious/critical; available in Window, dedicated and shared workers but not service workers; spec requires substantial change before state flips to avoid flip-flopping; `PressureObserver.knownSources` for detection; `observe()` can throw `NotSupportedError` — [MDN Compute Pressure](https://developer.mozilla.org/en-US/docs/Web/API/Compute_Pressure_API)
- `HTMLVideoElement.getVideoPlaybackQuality()` is Baseline widely available (since Feb 2020 per MDN) with `totalVideoFrames`/`droppedVideoFrames` — [MDN](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/getVideoPlaybackQuality). (Field-level details were not on the fetched page; Safari support not listed explicitly.)
- Chrome DevTools team: throttling matches real phones for CPU/JS-bound work (189 ms real vs close simulated), but for paint/GPU-compositing-heavy interactions a phone took 620 ms vs 270 ms throttled; throttling does not reproduce slower disk, memory bandwidth, or thermal throttling; at 4x the main thread is suspended about 75% of the time — [Chrome blog](https://developer.chrome.com/blog/devtools-grounded-real-world)
- Lighthouse uses a fixed mid-tier CPU emulation plus a `benchmarkIndex` to indicate host speed — [Lighthouse throttling doc](https://raw.githubusercontent.com/GoogleChrome/lighthouse/HEAD/docs/throttling.md)

### Inferences
- Governor design (from general engineering practice, no published source found): step quality down quickly (e.g. after a few consecutive over-budget frames/windows) and step up slowly (long stable window, one step at a time, with a cooldown after any downgrade) to avoid oscillation. Levers in cost order: effect cost and caption update rate, preview resolution/DPR, then frame rate.
- Use `getVideoPlaybackQuality` and `requestVideoFrameCallback` timing for video; use rAF delta histograms for canvas.
- Thermal throttling in sustained decode cannot be emulated; it needs real-device soak tests (10-15 min) and a governor that keeps degrading after warm-up.

### Gaps
- No primary source found for published governor algorithms, hysteresis constants, or measured thermal throttle curves on phones during sustained decode.
- Battery Status API, Save-Data and prefers-reduced-motion were not researched (background knowledge: Battery Status is Chromium-only and absent in Safari; UNVERIFIED).
- Compute Pressure support in Android Chrome and Safari not confirmed (MDN table did not load).

## Lifecycle: visibility, freeze, context loss, audio, wake lock, PWA vs tab

### Takeaway
Treat `visibilitychange` to hidden as the last reliable signal and persist state there; on iOS expect WebGL context loss and AudioContext suspension/"interrupted" after backgrounding and code idempotent recovery. Page Lifecycle (freeze/resume) is Chromium-only.

### Cited Findings
- Page Lifecycle API (freeze/resume, `document.wasDiscarded`) is supported in Chrome/Edge, not Firefox or Safari; hidden state should be treated as likely end of session; `pagehide` with `persisted` distinguishes bfcache from termination; `unload` is unreliable and can block bfcache; before freezing close IndexedDB/connections and release Web Locks. Android `wasDiscarded` support was said to be tracked separately; on Android/iOS the system may kill stopped apps with no callback — [Chrome Page Lifecycle](https://developer.chrome.com/docs/web-platform/page-lifecycle-api), [WICG web-lifecycle](https://github.com/WICG/web-lifecycle)
- iOS 17.0 and iPadOS 17 beta: spurious "WebGL: context lost" after backgrounding Safari; Safari 17.1 release notes reportedly list a fix for iPadOS; reports continued for iPhone/macOS; WebKit comment says iOS 16.6-16.7.2 branch lacked a fix. Secondary — [Apple forums 737042](https://developer.apple.com/forums/thread/737042), [WebKit 262628](https://bugs.webkit.org/show_bug.cgi?id=262628), [three.js discourse](https://discourse.threejs.org/t/context-lost-when-backgrounding-safari-on-ios-17-developer-beta-8/55772)
- Mitigation: handle `webglcontextlost` (preventDefault) and `webglcontextrestored`, recreate all GPU resources — same sources.
- AudioContext on iOS: suspended on background despite playback session type (iOS 17.0, fixed 17.1, bug 261554); state "interrupted" (bug 276016, open as of last report); `resume()` may never resolve while backgrounded (bug 281566, new, Oct 2024); audio silent after closing another audio tab on iOS 18 beta, fixed by `suspend()` then `resume()` (bug 276687, open). Workaround: suspend/resume on visibilitychange — [WebKit 261554](https://bugs.webkit.org/show_bug.cgi?id=261554), [276016](https://bugs.webkit.org/show_bug.cgi?id=276016), [281566](https://bugs.webkit.org/show_bug.cgi?id=281566), [276687](https://bugs.webkit.org/show_bug.cgi?id=276687)
- Screen Wake Lock API is Baseline 2025 "Newly available" (March 2025), secure context; locks are auto-released when the document becomes hidden or on low battery; re-request on visibilitychange inside try/catch; the sentinel cannot be reused — [MDN Wake Lock](https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API)
- Home-Screen web apps share Safari's storage quota — [MDN storage](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)

### Inferences
- Recovery checklist: on hidden, pause playback, snapshot project/playhead to IndexedDB/OPFS, release decoders and VideoFrames; on visible, `audioContext.resume()` with a timeout (promise may hang), rebuild GL resources if lost, reconfigure VideoDecoder and seek to a keyframe, re-acquire wake lock.
- Assume a full reload can occur at any time (jetsam, discard) and make project state durable and restorable.

### Gaps
- VideoDecoder behaviour after iOS backgrounding (error vs silent stall): no source found.
- Web Locks behaviour on mobile background/kill: not researched.
- iOS Home-Screen PWA vs tab differences in memory limit or background behaviour: not found; iOS 26 changes unverified.
- Whether the 17.1 WebGL fix covers iPhone: not confirmed.

## Capability detection and tiered fallback

### Takeaway
Probe with `isConfigSupported()` using fully specified codec strings, and verify by actually decoding/rendering a tiny sample, since support and hardware flags can lie. Keep every tier runnable and fall back at runtime after errors.

### Cited Findings
- WebCodecs requires fully specified codec strings (e.g. `avc1.4d0034`, `vp09.00.40.08.00`); devices support subsets; H.265 has big gaps outside Apple platforms; MP3 decode-only; unnecessary `flush()` hurts quality; available in dedicated workers; `reset()` can be reconfigured, `close()` is permanent — [MDN WebCodecs](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API); codec support table referenced at webcodecsfundamentals.org (not fetched)
- Safari 16.4 shipped 2D OffscreenCanvas only (WebGL2 in a worker returned null); a later comment says the workaround is unnecessary from Safari 17. Secondary — [WebKit bug results](https://www2.webkit.org/show_bug.cgi?id=253431)
- `PressureObserver.knownSources` and `'wakeLock' in navigator` style detection are documented — MDN pages above.

### Inferences
- Tiering: feature-test, then micro-benchmark (decode N frames, draw to GL, measure ms) to assign a tier; persist the tier and allow downgrade at runtime on `error` callbacks, context loss loops, or sustained frame-time misses.
- Pattern for oldest-supported iOS 16.4: main-thread 2D or WebGL path, no WebGL2 in workers.

### Gaps
- Safari WebCodecs ship versions (background knowledge: VideoDecoder 16.4, AudioDecoder later; UNVERIFIED), `hardwareAcceleration` honoring, AudioWorklet and SAB/crossOriginIsolated support in Safari: not verified.

## Proxy media

### Takeaway
No sources found.

### Cited Findings
- None found for on-device proxy generation cost, resolution/GOP choices or battery cost.

### Inferences
- General practice (UNVERIFIED): small all-intra or short-GOP proxies make scrubbing cheaper; generating them with WebCodecs competes with the preview for the same decoder/thermal budget, so schedule it opportunistically while plugged in or paused.

### Gaps
- Entire topic: need targeted research (editor vendor blogs, OPFS write performance on iOS, encode throughput on phones).

## Testing and measurement

### Takeaway
Real devices are the reference; CPU throttling is approximate and weak for GPU/thermal. BrowserStack supports Playwright on real iOS Safari.

### Cited Findings
- BrowserStack Automate runs Playwright on real iPhones/iPads with Safari (100+ device-browser combinations) and offers Safari DevTools access on real iOS devices — [BrowserStack announcement](https://www.browserstack.com/blog/browserstack-launches-industry-first-playwright-testing-on-real-ios-devices-with-safari/), [Safari remote debugging](https://www.browserstack.com/guide/safari-remote-debugging)
- A hands-on report found real-device cloud camera/mic use injected fixed media (Chrome on Android) — [AddPipe](https://blog.addpipe.com/camera-microphone-testing-using-browserstack/)
- Chrome DevTools throttling limitations: see adaptive-quality section — [Chrome blog](https://developer.chrome.com/blog/devtools-grounded-real-world)
- Long Animation Frames API: MDN page fetch returned 404; not verified here.

### Inferences
- Cloud device farms are short-session; long thermal soak tests need an owned device lab. Calibrate CPU throttle rate against one real low-end phone on your own workload.

### Gaps
- Sauce Labs, Firebase Test Lab, LambdaTest media-feature support; whether cloud iOS devices expose WebCodecs/GPU traces; LoAF and rVFC RUM stats; privacy-conscious telemetry practices: not researched.

## Animated caption/text cost and Persian/Arabic in workers

### Takeaway
Text drawing works in worker OffscreenCanvas (since a 2019 WebKit patch), but font loading in workers via FontFace was historically unimplemented in WebKit and Safari support today is unverified; test Arabic shaping on real Safari.

### Cited Findings
- `FontFace` is available in Web Workers per MDN; worker font set is `WorkerGlobalScope.fonts` (constructor accepts ArrayBuffer sources) — [MDN FontFace](https://developer.mozilla.org/en-US/docs/Web/API/FontFace)
- WebKit bug history: text functions work on OffscreenCanvas in workers (2019 patch) but FontFace in workers was unimplemented and split into a separate bug; completion not confirmed. Secondary — [WebKit 183720](https://bugs.webkit.org/show_bug.cgi?id=183720), [WebKit 202793](https://www2.webkit.org/show_bug.cgi?id=202793)
- A WPT sync record lists OffscreenCanvas `textAlign` start/end with ltr/rtl failing in Safari (date/version unknown) — [Mozilla bug 1676108](https://bugzilla.mozilla.org/show_bug.cgi?id=1676108)

### Inferences
- Safe design: pre-render caption glyph runs/words to cached bitmaps (main thread where fonts are guaranteed) and transfer ImageBitmaps; render captions at a lower rate than video; avoid per-frame shadow/stroke/filter and cache them (general practice, UNVERIFIED for numbers).

### Gaps
- Canvas2D shadow/stroke/filter cost numbers on mobile: no source. Safari `WorkerGlobalScope.fonts` status and Arabic/Persian shaping in a Safari worker: not found. Chromium behavior not researched.
