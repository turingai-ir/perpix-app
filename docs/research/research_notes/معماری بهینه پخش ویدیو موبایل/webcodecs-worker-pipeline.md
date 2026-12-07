# WebCodecs decode pipelines in Workers for real-time editor preview on mobile browsers

Research date: 2026-12-07. About 14 tool calls. Primary sources were reached only partly: several pages truncated, and many questions (throughput, instance limits, proxy cost) have no published primary data that I could find. Gaps are listed explicitly.

## 1. Support matrix (VideoDecoder/AudioDecoder/VideoEncoder/VideoFrame/ImageDecoder, main vs Worker, codecs, HW vs SW, isConfigSupported)

### Takeaway
Safari on iOS has had WebCodecs (video) since 16.4 and added AudioDecoder/AudioEncoder in 26.0; Chrome Android is listed as supported. Both decoder interfaces are exposed in Dedicated Workers. Per-codec, per-device coverage, HW vs SW and ImageDecoder status could not be verified from primary sources.

### Cited Findings
- caniuse marks Safari iOS 3.2-16.3 unsupported, 16.4-18.7 "Partial support", 26.0-27.1 supported (27.2 also supported); Chrome for Android supported "in version 158". The page does not explain what is missing in "partial". — [caniuse WebCodecs](https://caniuse.com/webcodecs)
- caniuse's per-API entry for VideoDecoder lists Safari iOS from 16.4 (as reported via search snippet; not opened directly). — [caniuse VideoDecoder](https://caniuse.com/mdn-api_videodecoder)
- Safari 26.0 adds `AudioEncoder` and `AudioDecoder` to WebCodecs (the post does not mention video classes). — [WebKit Features in Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)
- Safari 17.4 release notes list "Added WebCodecs HEVC support" (from search snippet, page not opened). — [Safari 17.4 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-17_4-release-notes.md)
- MDN: VideoDecoder and AudioDecoder are "Limited availability" (not Baseline), secure-context only, and available in Dedicated Web Workers. `isConfigSupported()` is the recommended runtime check. — [MDN VideoDecoder](https://developer.mozilla.org/en-US/docs/Web/API/VideoDecoder), [MDN AudioDecoder](https://developer.mozilla.org/en-US/docs/Web/API/AudioDecoder)
- Per a WebKit bug summary, on iOS VP8/VP9 go through WebCodecs VideoDecoder because no (hardware) decoder is available there; a separate bug reports decoded frames from VideoDecoder not displayed on iOS-family devices (title: "VideoMediaSampleRenderer do not display decoded frames created by VideoDecoder"). Secondhand from search snippets; bug numbers not individually opened. — [WebKit search hits](https://bugs.webkit.org/show_bug.cgi?id=311593), [bug 284448](https://bugs.webkit.org/show_bug.cgi?id=284448)
- A report states Safari `isConfigSupported` returned true for an HEVC config but decoding then failed with "EncodingError: Decoder failure" (support-check mismatch). Secondhand search snippet; which OS/device unknown. — [WebKit Bugzilla search result](https://bugs.webkit.org/show_bug.cgi?id=325884) (unverified mapping of this URL to the claim)
- Chrome: `AudioDecoder.isConfigSupported()` returned a false positive, fixed in Chrome 130.0.6711.0. — [Remotion/Mediabunny WebCodecs bugs list](https://www.remotion.dev/docs/mediabunny/webcodecs-bugs)
- Chrome: VideoDecoder failed on interlaced content when routed to hardware decoder (fixed 144.0.7514.0); HEVC key-frame detection too strict (fixed 149.0.7820.0); H.264 key-frame detection failures with AUD / "Unspecified" NALUs (fixed 151 / 145); software AVC decoder dropped initial B-frames (fixed 156.0.8064.0). — [Remotion bugs list](https://www.remotion.dev/docs/mediabunny/webcodecs-bugs)

### Inferences
- Treat `isConfigSupported` as necessary but not sufficient on both engines: validate by decoding the first real keyframe(s) of each file and fall back (proxy/transcode or `<video>`) on error.
- For iOS 16.4-18.x, assume no AudioDecoder; plan audio via Web Audio `decodeAudioData` or a WASM decoder (inference from the 26.0 post; I did not confirm a 16.4-18.x AudioDecoder absence directly).

### Gaps
- No primary table of codec x OS x HW/SW (H.264, HEVC, VP9, AV1, AAC, Opus) for iOS or Android. Not found.
- ImageDecoder support/Worker exposure in Safari and Chrome Android: not verified (spec excerpt did not include the interface).
- VideoEncoder status in iOS 16.4-26 and Chrome Android: not verified from a primary source.
- Which iOS version added Worker exposure of WebCodecs: not verified (caniuse does not say).

## 2. Decode throughput, seek latency, 60 fps/B-frames, concurrent decoder limits

### Takeaway
I found no published real-device decode fps, first-frame-after-seek, or measured concurrent-decoder cap for iOS or Android. Only anecdotal/secondary evidence exists on seek cost and on Android MediaCodec instance scarcity.

### Cited Findings
- A Mozilla bug says on Android only a few MediaCodec instances can exist at once; on the Android x86_64 emulator (H.264 allows 4 instances) the next `configure()` fails, and decoders dropped without `close()` keep holding instances until GC. This is about Firefox, an emulator, not Chrome on a phone. — [Mozilla Bug 2087195](https://bugzilla.mozilla.org/show_bug.cgi?id=2087195)
- Mozilla notes each `MediaCapabilities.decodingInfo` request can create a decoder and consume those slots (secondhand snippet). — [Mozilla Bugzilla](https://bugzilla.mozilla.org/show_bug.cgi?id=2087195)
- WebKit MSE seek bug (2020, older data): the decoder pre-decodes ahead; frame-by-frame seeking flushes and redoes work, several times more expensive; commenters report all-intra files give constant but not faster seek and degraded performance on iOS/macOS with 100% I-frame video. — [WebKit Bug 200949](https://bugs.webkit.org/show_bug.cgi?id=200949), [Bug 232076](https://www2.webkit.org/show_bug.cgi?id=232076)
- iPadOS 15 regression: stutter for several seconds after manual seek, also in the native player (2021, old). — [WebKit Bug 229413](https://bugs.webkit.org/show_bug.cgi?id=229413)
- Safari 26.0 includes a fix for "MP4 seeking with B-frames" (media element, not WebCodecs-specific). — [Safari 26.0 post](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)
- Chrome: rendering on a 144+ Hz monitor throttles VideoDecoder 5-10x (desktop, open); YUV VideoFrame canvas draws 5-10x slower when resized (fixed 145.0.7580.0). — [Remotion bugs list](https://www.remotion.dev/docs/mediabunny/webcodecs-bugs)
- Chrome (Android): "VideoDecoder-made VideoFrames can only be drawn once; else they draw what was drawn before" (open). Implication: draw each frame once or copy it. — [Remotion bugs list](https://www.remotion.dev/docs/mediabunny/webcodecs-bugs)
- Firefox perf-test bug targets <100 ms feed-to-output for real-time but is a tracker, not measurement. — [Mozilla Bug 1963199](https://bugzilla.mozilla.org/show_bug.cgi?id=1963199)

### Inferences
- Budget a single (at most two) active hardware VideoDecoder at a time on phones, always `close()` explicitly, and pool/reuse decoders per track. This is a conservative design inference from the Android emulator evidence, not a measured number.
- Because seek cost is dominated by distance to previous keyframe plus decode-to-target, short-GOP proxies are plausible; evidence for iOS being worse with all-intra comes only from 2020-21 media-element bugs.

### Gaps
- Real-device fps (1080p/4K, 60 fps), seek latency, hardware-instance limits on iOS and Chrome Android: not found. Needs own device benchmark.
- Chromium's actual limits and error on exceeding them: not found (search did not reach issues.chromium.org content).

## 3. Memory, frame lifetime, backpressure, tab-kill, catch-up strategies

### Takeaway
Spec and docs make `close()` on every output frame mandatory in practice, and backpressure is via `decodeQueueSize`/`dequeue`. UAs may reclaim background or inactive codecs. No source on iOS OOM behaviour or outstanding-frame budgets.

### Cited Findings
- Spec: "Authors are encouraged to call close() on output VideoFrames immediately"; not releasing or waiting for GC "can cause decoding to stall." — [W3C WebCodecs](https://www.w3.org/TR/webcodecs/)
- Spec: while a codec is saturated, extra `decode()` calls buffer in the control queue and raise `decodeQueueSize`; codec system resources "MAY be quickly exhausted and SHOULD be released immediately". — [W3C WebCodecs](https://www.w3.org/TR/webcodecs/)
- Spec section 11: UA MAY reclaim codecs under constraint, closing with `QuotaExceededError`; only inactive (no progress in 10 s) or background (hidden document) codecs; must not reclaim active foreground codecs; active background audio decoders in audible tabs protected. — [W3C WebCodecs section 11](https://www.w3.org/TR/webcodecs/#codec-resource-reclamation)
- MDN: `decodeQueueSize` decreases fire `dequeue`; `flush()` resolves when pending work done; `reset()` clears configuration and queue; sending thousands of chunks at once can make the decoder close or fail (via search summary of MDN guide). — [MDN VideoDecoder](https://developer.mozilla.org/en-US/docs/Web/API/VideoDecoder), [MDN Using WebCodecs](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Using_the_WebCodecs_API)
- Chrome docs: move frame/chunk handling into a worker; VideoFrame is transferable between workers; call `close()` before GC; encoder example drops frames when `encodeQueueSize` is large. No decoder-specific backpressure, GPU memory, or mobile guidance. — [Chrome WebCodecs best practices](https://developer.chrome.com/docs/web-platform/best-practices/webcodecs)
- Mediabunny: call `close()` on each sample; breaking a `for await` loop releases decoders; `CanvasSink` `poolSize` keeps VRAM constant, size 1 enough for sequential closed iteration. — [Mediabunny media sinks](https://mediabunny.dev/guide/media-sinks)

### Inferences
- Because a hidden tab's codecs can be reclaimed with `QuotaExceededError`, the Worker should treat decoder `error` callbacks as recoverable: recreate, reconfigure from the last keyframe, and re-seek on `visibilitychange`. (Spec-based inference; I did not confirm Safari decoder reset on backgrounding from a primary source.)
- A simple strategy: keep at most N (small) frames outstanding, pause feeding when `decodeQueueSize` exceeds a small threshold, drop non-target frames after a seek by closing them immediately.

### Gaps
- iOS memory ceilings, tab-kill behaviour with outstanding GPU frames: no source found.
- Safari decoder reset on backgrounding, flush hangs: search found no matching WebKit bug (only a 2019 HTML-video bug about app switching on iOS 12.1). Unverified.
- Skip-to-keyframe/catch-up strategies: no primary source; library behaviour not inspected.

## 4. Known bugs and workarounds

### Takeaway
Remotion's maintained list (36 entries) and WebKit bugs give concrete Safari/Chrome defects; the key iOS/Safari one for a preview pipeline is out-of-order output, now fixed.

### Cited Findings
- WebKit bug 287516 "WebCodecs VideoDecoder Outputs Frames in Incorrect Order" is RESOLVED FIXED; duplicate bug 302714 reproduced on Safari 26 / macOS 26 Apple silicon, with different ordering when the decoder runs in a Web Worker (linked to mediabunny issue #223). Reporter workaround: custom reordering on the user side for Safari. Fix version/shipping release not stated. — [WebKit 302714](https://bugs.webkit.org/show_bug.cgi?id=302714)
- Safari bugs (listed as Open): GStreamer-backed AudioDecoder returns reversed/negated timestamps when first chunk has negative timestamp; AAC AudioEncoder treats first 1024 samples as silence. Fixed Safari entries: ArrayBuffer-backed YUV VideoFrame with `visibleRect` rendered wrongly, `AudioData.copyTo()` tab crash, WebM garbled audio with BlockGroup, AAC encoder config description. — [Remotion bugs list](https://www.remotion.dev/docs/mediabunny/webcodecs-bugs)
- Chrome (Android): frames drawable only once (above). Chrome macOS: VideoDecoder ignores `colorSpace` for H.264 on VideoToolbox, outputs bt709. Chrome: AudioDecoder ignores negative-timestamp chunks (fixed 156.0.8070.0). — [Remotion bugs list](https://www.remotion.dev/docs/mediabunny/webcodecs-bugs)
- Safari 26.1 fixed a black screen for video using the WebGPU renderer in WebCodecs (from snippet). — [WebKit Features for Safari 26.1](https://webkit.org/blog/17541/webkit-features-for-safari-26-1/)
- The Remotion page lists no OS versions and no workarounds.

### Gaps
- Rotation metadata handling: not researched from a source (Mediabunny sinks docs mention CanvasSink can rotate/flip, which implies rotation is applied at the sink level; not confirmed for VideoSampleSink).
- Flush hangs and Safari backgrounding reset: no source found.

## 5. Library behaviour (mediabunny, mp4box.js, web-demuxer, libav.js, ffmpeg.wasm)

### Takeaway
Mediabunny is a dependency-free, tree-shakable wrapper that handles decoder configuration and backpressure. I could not verify claims about the other libraries' mobile behaviour.

### Cited Findings
- Mediabunny wraps WebCodecs for hardware-accelerated decode/encode, handles backpressure, zero dependencies, tree-shakable. — [Mediabunny introduction](https://mediabunny.dev/guide/introduction)
- Sinks are stateless lightweight wrappers per track: `EncodedPacketSink` (`getPacket`, `getKeyPacket`, `getNextPacket`, `packets()` in decode order), `VideoSampleSink` (decoded `VideoSample` in presentation order), `CanvasSink` (rotate/flip/crop/scale, optional canvas pool), `AudioSampleSink`, `AudioBufferSink` (Web Audio buffers). `getSample(t)` returns last sample at or before `t`; `samples(start,end)` iterates; `samplesAtTimestamps` avoids decoding the same packet twice; `verifyKeyPackets: true` guards against mislabeled keyframes. — [Mediabunny media sinks](https://mediabunny.dev/guide/media-sinks)
- Real-time playback pattern implied by the docs: audio via `AudioBufferSink.buffers(start)` scheduled on `AudioContext` at `baseTime + timestamp`; video via consuming `VideoSampleSink`/small `CanvasSink` pool and closing each frame. The doc has no dedicated real-time playback section (the summarizer inferred this). — [Mediabunny media sinks](https://mediabunny.dev/guide/media-sinks)
- MasterSelects (open-source editor) demuxes with MP4Box and decodes with WebCodecs VideoDecoder hardware acceleration. — [MasterSelects docs](https://raw.githubusercontent.com/Sportinger/MasterSelects/master/docs/Features/Proxy-System.md)
- Hugh Fenghen's WebAV benchmark covers desktop (M1 MacBook Pro, Windows PCs) 1080p H.264 export; no phones. — [WebAV benchmark post](https://hughfenghen.github.io/posts/2024/07/27/webcodecs-performance-benchmark-en)

### Gaps
- mp4box.js, web-demuxer, libav.js, ffmpeg.wasm: no sources fetched. Mediabunny's own seek internals, mobile caveats, Remotion's usage details, and mediabunny GitHub issues (including #223) were not opened.

## 6. Proxy/transcode-on-import strategies

### Takeaway
Existing editors use proxies, but I found no phone timings or all-intra-on-mobile data. One project abandoned all-intra MP4 for JPEG frame proxies.

### Cited Findings
- MasterSelects: all-intra MP4 proxy path kept in code but not active; the active path stores packed JPEG frame data in the project folder; proxy ready at >=98% of expected frame indices; one generation at a time; resumable from disk. — [MasterSelects Proxy System](https://raw.githubusercontent.com/Sportinger/MasterSelects/master/docs/Features/Proxy-System.md)
- FreeCut scales proxies within 960x540, video-only, with user-requested work prioritized (secondhand search summary). — [Greptile FreeCut docs](https://www.greptile.com/grepository/walterlow/freecut/docs/media-processing-services)
- OPFS provides per-origin private storage; one editor requires Chrome/Edge 113+ (Safari/Firefox not covered). — [WebAV editor post](https://hughfenghen.github.io/posts/2024/10/28/webav-video-editor-en)
- Kapwing (web.dev case study) and Clipchamp (W3C workshop talk) exist as WebCodecs editor case studies; not read. — [Kapwing](https://web.dev/case-studies/kapwing), [Clipchamp](https://www.w3.org/2021/03/media-production-workshop/talks/soeren-balko-clipchamp-webcodecs.html)

### Gaps
- Transcode time on phones, OPFS quota on iOS Safari, VideoEncoder availability/quality on iOS: not found.

## Overall caveats
- Late-2026 state: caniuse and Remotion lists are current; WebKit 2019-2021 seek bugs are old data and may not apply.
- Several statements come from search-result summaries rather than opened pages; they are marked secondhand.
