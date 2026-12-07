# WebCodecs decoding on mobile browsers (iOS Safari, Android Chrome) and mediabunny real-time playback patterns

Note: WebFetch returns model-summarised page text, not raw HTML. Items below are what those fetches returned; items not found are in Gaps.

## Codec support by platform (H.264, HEVC, VP9, AV1, AAC, Opus, MP3)

### Takeaway
No primary source I could open gives a per-codec, per-OS hardware/software table for iOS 16.4-26 or Android Chrome. Only API-level availability and a few codec-specific bugs were verified. Treat per-codec support as runtime-detected (isConfigSupported / mediabunny canDecode).

### Cited Findings
- MDN BCD: VideoDecoder (incl. isConfigSupported, configure) in safari_ios mirrors Safari 16.4 and chrome_android mirrors Chrome 94; no partial_implementation/notes. Config `rotation` and `flip` options: chrome_android Chrome 138, safari_ios has no version listed, marked experimental. — [BCD VideoDecoder.json](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/VideoDecoder.json)
- WebKit blog: "Safari 26 beta expands support for WebCodecs API by adding AudioEncoder and AudioDecoder"; article lists no codecs for WebCodecs. — [WebKit blog, WWDC25](https://webkit.org/blog/16993/news-from-wwdc25-web-technology-coming-in-safari-26-beta/)
- mediabunny: availability "depends on the browser and thus cannot be guaranteed by this library"; page names no Safari/iOS/Android specifics. Encoding gaps: AAC encode unsupported in some browsers, MP3 and FLAC encode unsupported; AC-3/E-AC-3/DTS/TrueHD not natively supported. `canDecode` checks typical settings (video 1280x720, audio 2ch/48kHz); track.canDecode() uses real config. Page does not state AAC/Opus/MP3 *decode* results per browser. — [mediabunny supported formats](https://mediabunny.dev/guide/supported-formats-and-codecs)
- WebKit bug 262950 (Oct 2023, STP 179-185, macOS 13): HEVC `isConfigSupported()` returned true but decoding failed with EncodingError "Decoder failure" (VideoToolbox error -12909); fix r271728 committed 2023-12-08 but bug REOPENED (remaining incorrect decode) as of 2023-12-25. — [bug 262950](https://bugs.webkit.org/show_bug.cgi?id=262950)
- WebKit bug 325884 (filed 2026-09-30, fixed 322513@main on 2026-10-02): software VP9 decoder (LibWebRTCVPXVideoDecoder, used by WebCodecs) silently dropped 4:4:4 frames (promise resolves, no output) and corrupted 12-bit frames (treated as 10-bit). Fix asks for explicit errors for unsupported 12-bit/4:4:4. — [bug 325884](https://bugs.webkit.org/show_bug.cgi?id=325884)
- Remotion list of Chrome bugs: software AVC decoder dropped initial B-frames (fixed 156.0.8064.0); HDR HEVC VideoFrame drawn as transparent (fixed 148); HEVC key-frame detection too strict (fixed 149.0.7820.0); interlaced content failing on hardware decoder (fixed 144.0.7514.0); H.264 key-frame detection fixes (145.0.7624.0, 151.0.7916.0); AudioDecoder.isConfigSupported false positive (fixed 130.0.6711.0); VideoDecoder ignores colorSpace for H.264 on macOS VideoToolbox (open); VideoDecoder rejects non-IDR AVC key frames (open). — [Remotion WebCodecs bugs](https://www.remotion.dev/docs/mediabunny/webcodecs-bugs)
- mediabunny issues (all closed): #471 MP4 with 1-channel AAC fails to decode on iOS Safari (closed Aug 26, 2026); #445 iPhone 13 fails to decode 4K MP4 during conversion (closed Jul 29, 2026). — [issue search](https://github.com/Vanilagy/mediabunny/issues?q=is%3Aissue+iOS+OR+Safari+OR+Android+OR+mobile)

### Inferences
- iOS Safari 16.4-18.7 has VideoDecoder only (see next section); AudioDecoder arrives in 26. Decoding AAC/Opus/MP3 on older iOS therefore needs a non-WebCodecs path (e.g. mediabunny custom decoder/Web Audio decodeAudioData) - inference, not tested.

### Gaps
- Per-codec (HEVC 10-bit, VP9, AV1) hardware vs software tables for iOS 16.4/17/18/26 and Android Chrome: not found in primary sources. WebKit release notes for 26.2 and 26.4 searched; no WebCodecs entries seen in excerpts (not fully read). Safari 26.1 notes reportedly mention a WebCodecs WebGPU-renderer black screen fix (search snippet only, unverified).
- Chrome Status / Chromium docs codec matrix not opened.

## caniuse "partial" meaning for iOS Safari 16.4-18.7

### Takeaway
Partial = "Video-only support": VideoDecoder/VideoEncoder etc. present, but AudioDecoder/AudioEncoder/AudioData not (audio arrived in Safari 26).

### Cited Findings
- caniuse data: iOS Safari 16.4 through 18.5-18.7 = "a #1", note 1 = "Video-only support"; 26.0 through 27.2 = "y". Description "API to provide more control over the encoding and decoding of audio, video, and images." — [caniuse features-json/webcodecs.json](https://raw.githubusercontent.com/Fyrd/caniuse/main/features-json/webcodecs.json); page confirms only "Partial support" label without extra notes — [caniuse](https://caniuse.com/webcodecs)
- WebKit confirms Safari 26 beta added AudioEncoder and AudioDecoder. — [WebKit blog](https://webkit.org/blog/16993/news-from-wwdc25-web-technology-coming-in-safari-26-beta/)

### Inferences
- "Video-only" is consistent with audio interfaces being the missing ones; the note does not enumerate interfaces (e.g. ImageDecoder), so the exact list is unverified.

### Gaps
- Exact list of missing interfaces on 16.4-18.7 not enumerated by any source opened (ImageDecoder status not checked).

## Android Chrome: VideoFrame drawable only once / stale frames

### Takeaway
Remotion's list contains an open Chromium bug 579043455: VideoFrames from VideoDecoder on Android can only be drawn once (later draws show earlier content). The documented mediabunny workaround is to copy each frame to a canvas immediately in the decoder output callback.

### Cited Findings
- Remotion list entry (paraphrase), filed by Vanilagy, status Open: VideoFrames from VideoDecoder on Android can only be drawn once; later draws show earlier content. — [Remotion WebCodecs bugs](https://www.remotion.dev/docs/mediabunny/webcodecs-bugs); tracker https://issues.chromium.org/issues/579043455 (page not readable without sign-in)
- mediabunny #573 (closed Oct 29, 2026, commit 38aab60): on Android Chrome real-time H.264 playback via CanvasSink/VideoSampleSink ended on a stale picture (last 9-13 frames repeat). Cause: decoder.flush() at end of packets while decoded frames still queued; Chromium MediaCodec path resets codec on flush, invalidating frames already handed out. Desktop Chrome and iOS unaffected. Workaround: copy frame to canvas as soon as decoder emits it; a commenter added a one-pixel getImageData readback before the flush reset. Fix version not named in the thread. — [issue 573](https://github.com/Vanilagy/mediabunny/issues/573)

### Inferences
- Do not hold VideoFrames in a queue on Android expecting later drawImage; render/copy at output time (or into ImageBitmap/canvas pool) and avoid flush with pending frames.

### Gaps
- Chromium issue body/versions/affected Chrome milestones: not readable. Whether #573 and 579043455 are exactly the same symptom is inferred from cross-reference in the thread.

## Safari backgrounding / idle decoder, QuotaExceededError, flush hangs

### Takeaway
The spec permits codec reclamation with QuotaExceededError for background/inactive codecs; I found no WebKit bug or thread documenting actual iOS Safari reclaim behaviour or a recovery pattern.

### Cited Findings
- W3C WebCodecs section 11: UA may reclaim a codec by running Close with QuotaExceededError; "active" = progressed in the past 10 seconds (output() call counts); "background" = owning document hidden; UA may reclaim only inactive and/or background codecs, never active foreground ones; active background encoders, decoders alongside an active encoder, and AudioDecoders in audibly playing tabs are protected. — [W3C WebCodecs](https://www.w3.org/TR/webcodecs/)
- Decode failure closes decoder with EncodingError per spec. — [W3C WebCodecs](https://www.w3.org/TR/webcodecs/)
- mediabunny #541 (closed Oct 5, 2026): Safari H.264 conversion hangs with default latency mode. #587 (closed Oct 28, 2026): iOS 26.2 WebKit conversion stalls near 8%, H.264 encoding never produces output. — [issue search](https://github.com/Vanilagy/mediabunny/issues?q=is%3Aissue+iOS+OR+Safari+OR+Android+OR+mobile) (titles only; bodies not read)
- mediabunny #223 (closed Nov 27, 2025): jittery output in Safari when conversion runs in a Web Worker; maintainer: WebKit bug regarding VideoDecoder in a Worker, reported as WebKit bug 302714; workaround: run on main thread in Safari. Commit "Fix user agent detection in workers" (Dec 8, 2025) referenced. — [issue 223](https://github.com/Vanilagy/mediabunny/issues/223)
- WebKit bug 287516 (VideoDecoder outputs frames in wrong order) listed Fixed. — [Remotion list](https://www.remotion.dev/docs/mediabunny/webcodecs-bugs)

### Inferences
- Recovery pattern suggested by spec only: handle error callback / QuotaExceededError by recreating the decoder, reconfiguring, and restarting from the previous keyframe. Not confirmed by any Safari source.

### Gaps
- No WebKit bug found for backgrounded/idle reclaim, flush hangs after reclaim, or a recommended recovery. Not found.

## Rotation (display matrix) handling

### Takeaway
mediabunny exposes track rotation from the container matrix and CanvasSink applies it by default. In the spec, rotation/flip are config fields copied onto output frames; whether Safari/Chrome Android honour them is unverified.

### Cited Findings
- mediabunny: track.getRotation() returns 0|90|180|270 clockwise; getDisplayWidth() is after aspect and rotation; getTransformationMatrix() available. — [mediabunny reading](https://mediabunny.dev/guide/reading-media-files)
- CanvasSink `rotation` option defaults to rotation in file metadata; applied before flipping, cropping, resizing. — [mediabunny media sinks](https://mediabunny.dev/guide/media-sinks)
- WebCodecs spec: decoder output algorithm assigns rotation and flip from the decoder config to the output frame. — [W3C WebCodecs](https://www.w3.org/TR/webcodecs/)
- MDN BCD: VideoDecoder configure/isConfigSupported `rotation`/`flip` options: Chrome Android 138; Safari iOS no version, experimental. — [BCD](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/VideoDecoder.json)

### Inferences
- With VideoSampleSink the app must apply rotation itself (or use CanvasSink); not verified whether VideoSample carries rotation - check mediabunny docs.

### Gaps
- Whether VideoFrame from Safari/older Chrome Android auto-applies rotation: not found.

## mediabunny sinks, performance, Remotion usage

### Takeaway
Use one sink per track, iterate with async iterators, close iterators, use CanvasSink pool to bound VRAM, and mind a known frame-buffering issue (about 40 decoded frames held when consumer pauses, fixed in later versions).

### Cited Findings
- VideoSampleSink: decoding internal; getSample returns last sample with timestamp <= requested; samplesAtTimestamps avoids decoding the same packet twice; presentation order. — [media sinks](https://mediabunny.dev/guide/media-sinks)
- CanvasSink: new canvas per yield unless `poolSize` set (round-robin; keeps VRAM constant; becomes stateful). — [media sinks](https://mediabunny.dev/guide/media-sinks)
- EncodedPacketSink: raw packets; `packets()` preloads and is recommended; metadata-only packets; verifyKeyPackets option. AudioBufferSink yields Web Audio AudioBuffers (getBuffer, buffers, buffersAtTimestamps). — [media sinks](https://mediabunny.dev/guide/media-sinks)
- Sink construction is free; breaking out of for-await cleans up decoders; manual iterators need return(). — [media sinks](https://mediabunny.dev/guide/media-sinks)
- #567 (closed Oct 15, 2026, commit 6f1a9c1): VideoSampleSink held ~40-45 decoded VideoFrames when consumer paused (1080p and 4K; ~560 MB at 4K estimated); fixed in v2 and backported, no version number in thread. — [issue 567](https://github.com/Vanilagy/mediabunny/issues/567)
- Remotion uses mediabunny in @remotion/media and @remotion/media-utils, Studio and remotion.dev/convert; replaced @remotion/media-parser and @remotion/webcodecs; versions must match. Remotion docs have no dedicated browser/mobile compatibility page (the /compatibility URL 404'd). — [Remotion mediabunny](https://www.remotion.dev/docs/mediabunny/)
- Chrome (desktop) bug: rendering on 144+ Hz monitors throttles VideoDecoder 5-10x (open); YUV VideoFrame canvas draws 5-10x slower when resized (fixed 145.0.7580.0). — [Remotion list](https://www.remotion.dev/docs/mediabunny/webcodecs-bugs)

### Gaps
- Pages for "media sources", mediabunny performance/real-time playback guide, and Player examples not opened. Open GitHub issues (only closed ones appeared; only page 1 of 3 read) not enumerated; no seek-specific issues found.

## Throughput/seek numbers and decoder instance limits

### Takeaway
Not found.

### Gaps
- No published decode-fps or seek-latency numbers for real phones, and no documented decoder instance limits for iOS/Android in sources opened. Only indirect: spec allows reclamation under constrained hardware codec resources; #445 (iPhone 13 failing 4K MP4 decode) exists but cause unread.
