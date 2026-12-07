# Mobile browser limits, on-device proxies, audio session (gap-closing, partial)

Scope note: ~19 tool calls; MDN/caniuse compat tables did not render through the fetch tool, so per-version support numbers are mostly NOT verified. Everything not listed with a source is in Gaps.

## iOS Safari memory / canvas limits; Android low-RAM

### Takeaway
The iOS canvas size cap was raised from 4096x4096 to 8192x8192 by WebKit bug 271002 (committed 2024-03-15); the shipping iOS version is not stated by WebKit, and one third-party test says iOS 18.0. No official WebContent jetsam thresholds by RAM were found.

### Cited Findings
- Bug 271002 "[iOS] Increase the limit on the canvas size to 8192x8192": RESOLVED FIXED, commit 276145@main on 2024-03-15; previous max 4096x4096 (since 2015, bug 145998); page does not name a shipping version — [WebKit Bugzilla 271002](https://bugs.webkit.org/show_bug.cgi?id=271002)
- Old limit 4096x4096 = 16,777,216 px ("Canvas area exceeds the maximum limit"); one blogger's empirical test says new limit is 8192x8192 = 67,108,864 px in iOS 18.0 and that Apple release notes do not mention it (single secondary source, UNVERIFIED) — [lionpuro post via search](https://lionpuro-com.pages.dev/posts/canvas-is-finally-usable-on-safari)
- Safari 17.0 notes list a fix for "canvas context allocation failures due to exceeding the maximum canvas memory limit" (a total canvas memory limit exists; no number given) — [WebKit Safari 17.0](https://webkit.org/blog/14445/webkit-features-in-safari-17-0/)
- Safari 17.0 added WebGL in OffscreenCanvas (iOS 17) and context-lost events for OffscreenCanvas — same source.
- Safari 17.1 (and 17.2 post) fixed "unnecessary WebGL: context lost errors after Safari was moved to the background on iPadOS" (rdar 115500744) — [Safari 17.1](https://webkit.org/blog/14391/webkit-features-in-safari-17-1/)

### Inferences
- Design for <=4096x4096 canvases for iOS < 18 and keep total canvas pixels small regardless; treat 8192 as ceiling, not target.

### Gaps
- WebContent kill thresholds by device RAM; total canvas memory number; OffscreenCanvas memory accounting; Android Chrome/Go low-RAM tab-kill and hardware-decoder-count behaviour: not found.

## OPFS, storage quota, eviction, persist()

### Takeaway
Safari 17+ quotas are disk-relative; best-effort by default; persist() is granted heuristically (e.g. Home Screen web app). Home Screen web apps are exempt from the ITP 7-day cap; whether OPFS is covered by the cap for Safari tabs is not stated.

### Cited Findings
- Origin quota up to 60% of disk (browser app), 15% (other apps/web apps? "other apps"), overall 80%/20%; cross-origin frames 10% of the origin quota — [WebKit storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/)
- Home Screen web apps have the same origin/overall quota as browser app (per that post's text) — same source.
- persist(): "WebKit currently grants a request based on heuristics like whether the website is opened as a Home Screen Web App"; default is best-effort; eviction by whole origin, LRU; may be spared if it has an active page; triggers: overall quota, system storage pressure, ITP inactivity — same source.
- ITP: script-writable storage deleted after 7 days without user interaction; "first-party domain of home screen web applications is exempt"; list names IndexedDB, LocalStorage, SessionStorage, media keys, SW registrations/cache; OPFS not mentioned — [WebKit Tracking Prevention](https://webkit.org/tracking-prevention/)
- createSyncAccessHandle: dedicated workers only, OPFS only, secure context; modes read-only/readwrite/readwrite-unsafe; MDN marks Baseline widely available since March 2023 — [MDN](https://developer.mozilla.org/en-US/docs/Web/API/FileSystemFileHandle/createSyncAccessHandle)

### Inferences
- A Safari-tab user can plausibly lose OPFS after 7 idle days (ITP covers "all other script-writeable storage"), but this is not explicit for OPFS (UNVERIFIED). Recommend Home Screen install + persist() and re-creatable proxies.

### Gaps
- Exact iOS Safari / Android Chrome version numbers for createSyncAccessHandle (MDN table not extractable; Safari 15.2 for iOS is from memory, UNVERIFIED); Android Chrome quota/eviction numbers; persist() behaviour on Chrome Android.

## On-device proxy generation (WebCodecs, mediabunny, ffmpeg.wasm, frame caches, GOP)

### Takeaway
Only mediabunny's documented API behaviour was verified; no timings, iOS/Android H.264 hardware-encode availability, ffmpeg.wasm mobile benchmarks, or recommended proxy GOP were found.

### Cited Findings
- Mediabunny Conversion: resize via width/height/fit; setting quality, keyFrameInterval or forceTranscode forces transcode; default quality 'high'; `hardwareAcceleration` option ('no-preference' | 'prefer-hardware' | 'prefer-software') for decode and encode; auto-picks an encodable codec else discards track (`no_encodable_target_codec`); high memory if tracks added at uneven pace; no mobile guidance — [Mediabunny converting media](https://mediabunny.dev/guide/converting-media-files)

### Inferences
- `keyFrameInterval` makes a short-GOP scrub proxy possible in-browser; speed vs realtime must be measured on target devices.

### Gaps
- Timings/realtime multiples, H.264 HW encode support per platform, ffmpeg.wasm mobile speed/memory, MasterSelects frame-cache details, recommended proxy GOP/resolution, server-side comparison: not searched/not found.

## Thermal, battery, low-power detection

### Takeaway
Compute Pressure is desktop-only in practice; no Android Chrome support found.

### Cited Findings
- Compute Pressure shipped in Chrome 125 on desktop; Android (incl. WebView) deprioritized (no telemetry access after Android 11); only "cpu" source supported — per search summary of [Chrome docs](https://developer.chrome.com/docs/web-platform/compute-pressure) and [blink-dev thread](https://groups.google.com/a/chromium.org/g/blink-dev/c/7leKysvPZWk) (I read only search snippets, not the full pages)
- API shape: sources "thermals"/"cpu", states nominal/fair/serious/critical, feature-detect via PressureObserver.knownSources — [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Compute_Pressure_API)

### Gaps
- Evidence on sustained decode+canvas throttling; Battery Status / Save-Data / iOS Low Power Mode detection: not found.

## Audio on iOS

### Takeaway
audioSession spec types/states verified; Safari implementation appears partial (type only as of 18.1.1); mute-switch effect, sample rate, outputLatency not verified.

### Cited Findings
- Types: auto, playback, transient, transient-solo, ambient, play-and-record (exclusive: playback, play-and-record, transient-solo); states: inactive, active, interrupted; on interruption, media elements pause, AudioContext suspends, mic mutes, and are resumed on active (not on inactive); use `onstatechange` — [W3C audio-session ED 13 Nov 2024](https://w3c.github.io/audio-session/)
- MDN usage: `navigator.audioSession.type = "playback"` guarded by `"audioSession" in navigator` — [MDN AudioSession](https://developer.mozilla.org/en-US/docs/Web/API/AudioSession)
- Safari 18.1.1 reportedly exposed only `type`, `state` undefined (WebKit bug report, via search snippet); Safari 26.0 notes show no AudioSession mention; status UNVERIFIED — [bug 283417](https://bugs.webkit.org/show_bug.cgi?id=283417), [bug 248811](https://bugs.webkit.org/show_bug.cgi?id=248811)
- Safari 17.0 fix: video playback no longer unexpectedly interrupts other apps' audio — [Safari 17.0](https://webkit.org/blog/14445/webkit-features-in-safari-17-0/)

### Gaps
- Mute switch effect of type values, 44.1 vs 48 kHz behaviour, background/lock-screen behaviour, outputLatency, AudioContext 'interrupted' code patterns (WebKit-specific state): not found.

## Page lifecycle on mobile

### Takeaway
Only the 17.1 WebGL context-loss fix was verified.

### Cited Findings
- See Safari 17.1 fix above (spurious WebGL context lost after backgrounding) — [Safari 17.1](https://webkit.org/blog/14391/webkit-features-in-safari-17-1/)

### Gaps
- pagehide/visibilitychange/freeze reliability, VideoDecoder behaviour on background, recovery patterns: not found.

## Telemetry and real-device testing

### Takeaway
getVideoPlaybackQuality is "Baseline widely available since Feb 2020" per MDN; the rest unverified.

### Cited Findings
- getVideoPlaybackQuality: Baseline widely available since February 2020 (MDN page text only documented totalVideoFrames in extract; droppedVideoFrames is in the spec) — [MDN](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/getVideoPlaybackQuality)

### Gaps
- requestVideoFrameCallback stats, Long Animation Frames support (MDN URL 404'd; Chrome-only is from memory, UNVERIFIED), Safari PerformanceObserver types, BrowserStack/Sauce/LambdaTest/Firebase media limitations: not found.
