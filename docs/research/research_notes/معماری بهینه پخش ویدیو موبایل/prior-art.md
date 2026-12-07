# Prior art: preview/playback architecture of web video editors, with a mobile focus

Research date: 2026-12-07. About 15 tool calls. Coverage is uneven: engineering disclosure from commercial editors is thin. Most vendors do not publish preview internals, and I did not find primary sources for Canva, Descript, VEED, WeVideo, Adobe Express, InVideo or Figma. Items marked (2021) or (2022-era) are old.

## Commercial products: what is publicly known about preview engines and mobile web

### Takeaway
Only three commercial editors have first-party disclosure: CapCut (WASM + WebCodecs), Kapwing (`<video>` cache + low-res proxies, WebCodecs only for thumbnails at the time) and Clipchamp (FFmpeg-WASM + WebCodecs, export-focused, 2021). None of these sources describes a mobile-browser editing architecture. One vendor SDK (IMG.LY CE.SDK) says video editing is unsupported on mobile browsers.

### Cited Findings
- CapCut web: the engine was ported from native code using WebAssembly and WebCodecs. The case study says editing must decode user videos to images and show them on the canvas under the preview. — [web.dev CapCut case study](https://web.dev/case-studies/capcut)
- CapCut (secondary, from a search summary of the Chinese-language page, not verified against the original): hardware-accelerated decoding sped up audio/video processing by nearly 300%, multiple 4K videos can play at once, and the editor engine is mostly C++ compiled with Emscripten. WASM exception handling cut package size by 15%. This is a Google-published marketing case study with self-reported numbers. — [web.dev CapCut (zh-cn)](https://web.dev/case-studies/capcut?hl=zh-cn)
- Kapwing playback: plays media through HTML5 `<video>` elements, cached for reuse, with limited control over them. It planned to move all playback to WebCodecs for finer buffering control and fewer mounted video elements. — [web.dev Kapwing](https://web.dev/case-studies/kapwing)
- Kapwing: "The bottleneck to achieving smooth frame drawing is decoding frames", which was done with an HTML5 video player. It was unreliable and degraded app responsiveness during frame rendering. — [web.dev Kapwing](https://web.dev/case-studies/kapwing)
- Kapwing uses WebCodecs for timeline thumbnails. The pipeline demuxes MP4 with mp4box, finds the nearest preceding keyframe, decodes forward with `VideoDecoder` to the target timestamp and closes non-matching frames. It ran on the main thread, with a worker version in progress. Mobile is not covered. — [web.dev Kapwing](https://web.dev/case-studies/kapwing)
- Kapwing stores media in IndexedDB with an in-memory cache in front (over 90% of media requests are served locally). It needed a custom mutex for read-modify-write access and `blocked`/`blocking` handlers. — [web.dev Kapwing](https://web.dev/case-studies/kapwing)
- Kapwing transcodes uploads to a lower resolution and bitrate for in-browser preview, and exports from the originals. This is server-side proxy generation. — [Kapwing blog, Scaling to 100k projects](https://www.kapwing.com/blog/how-we-built-it-scaling-to-100k-projects-a-day/)
- Clipchamp (2021): the pipeline has a decoder, a compositor and an encoder. WebCodecs was integrated into an FFmpeg-WASM pipeline through "codec stubs" calling from WASM into JS. Problems: the synchronous FFmpeg call stack had to be split into asynchronous calls, the H.264 SPS/PPS "description" needs a dry-run, and `VideoEncoder` has no back-pressure signal. The talk gives no details on workers, WebGL, memory strategy or mobile. — [Clipchamp W3C talk (2021)](https://www.w3.org/2021/03/media-production-workshop/talks/soeren-balko-clipchamp-webcodecs.html)
- Clipchamp later used a newer WebCodecs API in an origin trial, which improved decoding on low-spec Chromebooks. — [web.dev Clipchamp](https://web.dev/case-studies/clipchamp)
- IMG.LY CE.SDK (a vendor SDK, not an editor product): "Video editing is not supported on mobile browsers on any platform." Mobile needs native SDKs. Engine memory is capped at about 2 GB on phones and tablets (32-bit WASM address space), against 4 GB on desktop. It exposes `getUsedMemory()`/`getAvailableMemory()`. In Firefox, frames are converted on the CPU during playback, so multiple tracks may drop frames. — [IMG.LY CE.SDK limitations](https://img.ly/docs/cesdk/js/create-video/limitations-6a740d/)
- Descript: a FOSDEM 2026 deck on browser vs backend media processing exists and notes AV1 on Safari needs a hardware decoder (iPhone 15 Pro, M3 or newer). I did not read the deck, only a search snippet. — [FOSDEM 2026 slides](https://fosdem.org/2026/events/attachments/ZFUHDH-bridging_the_gap_between_browser_and_backend_media_processing/slides/266741/presentat_001td9g.pdf)

### Inferences
- Kapwing's pattern (proxy transcode, `<video>` for playback, WebCodecs for random-access frames) was a hybrid. It is probably still the common commercial pattern, but I have no 2026 confirmation.
- The CapCut case study suggests a canvas-based compositor fed by WebCodecs frames. The text does not state the rendering API, so GL vs 2D is unknown.
- The absence of mobile-web editing disclosure, plus CE.SDK's statement, suggests mobile browser editing is rare or secondary. Many vendors push users to native apps. This is inference, not confirmed.

### Gaps
- No primary sources found for Canva, Descript, VEED, WeVideo, Adobe Express, InVideo or Figma preview architecture. The Canva search returned only help pages and a third-party blog claiming WebGL, which is unverified.
- No confirmed claim that Clipchamp uses WebGPU for preview.
- No confirmed 2026 update on Kapwing's WebCodecs playback migration.
- DevTools-observed architecture was not performed here (no browser inspection); any such claim would be inference.

## Open source: decode, composite, audio, sync, phone limits

### Takeaway
Two families exist. (1) Remotion Player: `<video>`/`<audio>` elements driven by React frame state, with drift correction. (2) WebCodecs + canvas engines (Diffusion Studio on Mediabunny, omniclip, OpenCut's rework, others). Phone-specific performance data is almost absent from these projects' docs.

### Cited Findings
- Remotion Player: mounts `<video>` and sets `currentTime = frame / fps`. It re-seeks if drift exceeds `acceptableTimeShiftInSeconds`, pauses the timeline when media stalls (`useMediaBuffering`), and uses `<video>` in preview but `<OffthreadVideo>` (an image) when rendering. — [Remotion docs: Video](https://www.remotion.dev/docs/video)
- Remotion on mobile Safari: the docs call it the strictest browser for autoplay. Volume is always 1 unless `useWebAudioApi` is set (needs CORS). The Player pre-mounts silent audio tags that are played on user interaction. Double-tap fullscreen is unsupported on mobile. — [Remotion Player docs](https://www.remotion.dev/docs/player/api)
- Remotion on third-party summaries: playback runs on `requestAnimationFrame`, and backgrounded tabs can freeze and lose sync. This comes from DeepWiki and Code-IQ, which are not official. — [DeepWiki Remotion player](https://deepwiki.com/remotion-dev/remotion/5-player-system)
- Diffusion Studio core: written in TypeScript on Mediabunny. WebCodecs handles decode and encode, and decoded frames are painted via Canvas 2D. v2.0.0 removed PixiJS in favour of a custom 2D renderer (per a GitHub mirror release note, not the official repo). Other listings mention WebGPU/WebGL, so sources conflict. — [npm @diffusionstudio/core](https://npmjs.com/package/%40diffusionstudio%2Fcore); [release notes mirror](https://gh.r-mj.com/diffusionstudio/core/releases)
- OpenCut (classic Next.js version): HTML/Canvas preview, which is inconsistent with export. The docs describe a refactor to "binary rendering" similar to CapCut's. A ground-up Rust-core rewrite targets web, desktop, Android and iOS. The issue lists the engine core as in progress and gives no preview or decoding details. — [OpenCut architecture docs (mirror)](https://www.mintlify.com/OpenCut-app/OpenCut/development/architecture); [OpenCut issue 811](https://github.com/OpenCut-app/OpenCut/issues/811). The architecture page returned HTTP 410 on direct fetch, so the first claim is from a search summary.
- omniclip: the author said on Hacker News that decoding runs in a worker, frames are pushed into an array and drawn to a canvas concurrently. This is second-hand. — [HN thread](https://brianlovin.com/hn/40331968)
- Mediabunny (the library under Diffusion Studio and Remotion's newer media code): Remotion maintains a WebCodecs bug list. Safari items: VideoDecoder output in the wrong order (bug 287516, fixed), ArrayBuffer-backed YUV `VideoFrame` with `visibleRect` rendered wrongly (fixed), `AudioData.copyTo()` crashed the tab (fixed), AAC encoder issues, and a GStreamer audio decoder timestamp bug (open). Android Chrome (open): `VideoFrame`s from a decoder can only be drawn once. Desktop Chrome: decoder throttled 5-10x on 144 Hz+ monitors (open). — [Remotion WebCodecs bugs](https://www.remotion.dev/docs/mediabunny/webcodecs-bugs)
- WebCodecs support: caniuse lists iOS Safari 16.4 to 18.7 as partial (video only) and 26.0 and later as supported. — [caniuse WebCodecs](https://caniuse.com/webcodecs)

### Inferences
- Remotion's `<video>` + drift-correction design suits fixed compositions but handles many overlapping clips poorly, because each clip is a media element. It fits Kapwing's stated worry about many mounted video elements.
- The "frames drawn once" Android Chrome bug and the Safari ordering bug imply a canvas pipeline should copy each frame into its own texture or bitmap immediately and close the `VideoFrame`. This is my engineering inference.

### Gaps
- No iPhone/Android frame-rate, memory or thermal figures for Remotion, Diffusion Studio, omniclip or OpenCut.
- Did not verify the Etro, Motion Canvas, Theatre.js, Shotstack or Editly preview designs. Shotstack and Editly are server-side renderers, and I did not research them. Motion Canvas and Theatre.js were not searched.
- The FFmpeg-wasm editors were not covered beyond Clipchamp.

## Architecture patterns by use (play vs scrub vs export)

### Takeaway
The recurring split: `<video>` (or proxy video) for plain playback, WebCodecs frame-accurate decoding for scrub, thumbnails and export, and server-side or client-side low-res proxies to cut decode cost. No source I found shows a pure WebGPU-in-a-worker design shipping on mobile.

### Cited Findings
- `<video>` timing is coarse: `currentTime` is reported to two decimals, which cannot pin a frame at 60 fps. The element does not guarantee frame-accurate seeks. — [Grabyo W3C talk (2021)](https://w3.org/2021/03/media-production-workshop/talks/sacha-guddoy-media-element-accuracy.html)
- WebCodecs seeks must restart at a key frame, so seek cost scales with distance to the previous keyframe. — [MDN, Using the WebCodecs API](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Using_the_WebCodecs_API)
- Chrome's guide says WebCodecs does heavy work asynchronously and off the main thread. — [Chrome: Video processing with WebCodecs](https://developer.chrome.com/docs/web-platform/best-practices/webcodecs)
- Kapwing: server-side proxy for preview, local originals for export. Kapwing's CTO notes server processing can lose to network latency for small jobs. — [Kapwing blog](https://www.kapwing.com/blog/how-we-built-it-scaling-to-100k-projects-a-day/)
- Mozilla has Talos benchmarks for WebCodecs decode-to-canvas (thread, WebGL vs 2D, H.264/VP9/AV1) but I found no published results. — [Mozilla bug 1868470](https://bugzilla.mozilla.org/show_bug.cgi?id=1868470)

### Inferences
- Likely best-fit pattern for a mobile-first editor: `<video>` or short-GOP proxy for play, WebCodecs only where frame accuracy matters, a canvas compositor, and all-intra or short-GOP proxies so scrubbing is cheap. This is a synthesis of the sources, not a published recommendation.

### Gaps
- No published head-to-head benchmark of `<video>` vs WebCodecs vs WebGL texture upload found, on any platform. Any such comparison would need to be run on target devices.

## Reported mobile problems and fixes

### Takeaway
Memory is the main iOS risk, and the limit is not queryable. The evidence is mostly adjacent (image and audio decoding), not video-editor post-mortems.

### Cited Findings
- WebKit 2026 report: decoding 20 images in parallel got an iOS 26 page killed, while one at a time worked. — [WebKit bug 302801](https://bugs.webkit.org/show_bug.cgi?id=302801)
- WebKit (2021): `decodeAudioData` crashed the tab on iOS. There is no JS-visible memory ceiling, and the limit differs between iPhone and iPad. The reporter staggered calls by 100 ms. — [WebKit bug 227636 thread](https://lists.webkit.org/pipermail/webkit-unassigned/2021-July/985636.html)
- WebKit fixed `decodeQueueSize` not growing for audio, which broke back-pressure. — [WebKit bug 284448](https://bugs.webkit.org/show_bug.cgi?id=284448)
- WebCodecs spec: codec resources can be exhausted quickly and should be released as soon as they are no longer needed. — [W3C WebCodecs WD](https://www.w3.org/TR/2026/WD-webcodecs-20261119/)
- Clipchamp: no encoder back-pressure signal; memory "scarce". — [Clipchamp talk (2021)](https://www.w3.org/2021/03/media-production-workshop/talks/soeren-balko-clipchamp-webcodecs.html)
- CE.SDK: about 2 GB engine memory on phones/tablets; recommends monitoring memory before loading more video. — [IMG.LY limitations](https://img.ly/docs/cesdk/js/create-video/limitations-6a740d/)

### Inferences
- Practical rules (not documented Safari limits): keep few live decoders, close `VideoFrame`s immediately, throttle on `decodeQueueSize`, decode serially, stagger heavy work. Derived from the sources above.

### Gaps
- No documented concurrent `VideoDecoder` or `<video>` element limit for current iOS found. Thermal-throttling reports for web editors were not found.
- No iOS memory-kill post-mortem from a video editor found.
- Gaps in coverage for Android Chrome beyond the single frame-draw bug.

## Published benchmarks

### Takeaway
None found comparing preview approaches.

### Cited Findings
- See Mozilla Talos benchmark definition above (no results). CapCut's "nearly 300%" hardware decoding figure is a vendor claim with no baseline stated. — [Mozilla bug 1868470](https://bugzilla.mozilla.org/show_bug.cgi?id=1868470); [web.dev CapCut (zh-cn)](https://web.dev/case-studies/capcut?hl=zh-cn)

### Inferences
- PerPix should run its own benchmark on target phones: time-to-first-frame, seek error, sustained fps over 5+ minutes (thermal), and peak memory, for `<video>`, WebCodecs+2D canvas, and WebCodecs+WebGL.

### Gaps
- All of the above; no third-party numbers exist in what I found.
