# Audio playback architecture for a mobile browser multi-clip video editor (iOS Safari 16.4-26, Android Chrome)

Research date: 2026-12-07. About 12 searches/fetches. Items tagged [UNVERIFIED] come from background knowledge or secondary sources and were not confirmed from a primary source in this session.

## 1. AudioWorklet + ring buffer fed from a Worker (MessagePort vs SharedArrayBuffer)

### Takeaway
The canonical pattern (Chrome's "audio worklet design pattern") is a Worker producing audio into a SharedArrayBuffer ring buffer with the AudioWorklet as a dumb sink. SAB is supported on iOS Safari 15.2+ but is gated by cross-origin isolation (COOP/COEP) in practice, so for a site that cannot set those headers the realistic design is a MessagePort + Transferable ring (chunks posted to the worklet, which owns a private ring buffer) with played-frame counters posted back.

### Cited Findings
- Chrome's article says message passing alone is "suboptimal for real-time audio processing because of repetitive memory allocation and messaging latency"; the design pre-allocates two SABs (shared state + audio data), a dedicated Worker does the heavy work and the AudioWorklet is a simple sink. The Worker sleeps on an Atomics flag (REQUEST_RENDER) and the processor wakes it when the output ring nears an underflow threshold. — [Chrome: Audio worklet design pattern](https://developer.chrome.com/blog/audio-worklet-design-pattern)
- Underrun behaviour per the article: the processor does not wait for the Worker; output underflow yields silence/glitch ("duplicate or drop out"), recovering when render speed stabilises. Worker threads in Chrome run at lower priority than the audio rendering thread. — same source
- A ring buffer only reconciles buffer-size mismatches (worklet quanta are 128 frames); it does not give processing more time. — same source
- ringbuf.js is a wait-free single-producer/single-consumer ring buffer for the web; its README notes SAB needs specific server headers. — [ringbuf.js on npm](https://npmjs.com/package/ringbuf.js), [GitHub](https://github.com/br-matt/ringbuf.js)
- Chrome made SAB require cross-origin isolation (COOP + COEP) on Android from Chrome 88 and desktop from Chrome 92. Firefox gates from 79. — [Chrome: enabling SharedArrayBuffer](https://developer.chrome.com/blog/enabling-shared-array-buffer)
- Caniuse: SharedArrayBuffer supported on iOS Safari 15.2+ (disabled by default 10.3-15.1). The page does not state the isolation requirement. — [caniuse SAB](https://caniuse.com/sharedarraybuffer)
- WebKit bug 229559 "Enable SharedArrayBuffer support when COOP/COEP headers are used" is RESOLVED FIXED (shipping version not extracted). — [WebKit 229559](https://bugs.webkit.org/show_bug.cgi?id=229559)
- Web Audio API is supported on iOS Safari (6+; 14.5+ listed for current feature set). — [caniuse audio-api](https://caniuse.com/audio-api)
- A 2025 Apple-bug-tracker/Chrome-sample discussion is not needed here; the Chrome sample demo lives at [web-audio-samples shared-buffer](https://googlechromelabs.github.io/web-audio-samples/audio-worklet/design-pattern/shared-buffer).

### Inferences
- Without COOP/COEP, `crossOriginIsolated` is false and `new SharedArrayBuffer` is unavailable on current Chrome and (inferred from WebKit's COOP/COEP bug title) Safari; SAB is therefore not realistic unless the app (and all embedded cross-origin resources: CDN media, fonts, analytics) can adopt COEP `require-corp`/`credentialless`. Local-file-based editing (blob URLs) is same-origin and unaffected, but third-party scripts/images would break.
- Fallback design: Worker decodes/mixes -> posts Float32 chunks (Transferable, 0.25-1 s) via MessagePort to the worklet -> worklet keeps a private ring, outputs, and posts `{framesPlayed, contextTime}` back every N quanta. Worklet-side underrun = output silence + hold counter (do not advance master clock), which keeps the clock honest.
- Main-thread stalls do not affect the AudioWorklet or a dedicated Worker, but MessagePort delivery to the worklet is cheap and does not need the main thread if the Worker holds a direct MessagePort (transfer a MessageChannel port to both Worker and worklet). [UNVERIFIED in a primary source; standard Web Messaging behaviour.]
- Master clock = framesPlayed / sampleRate (+ in-ring unplayed offset) rather than `currentTime`, since currentTime counts silence during underruns.

### Gaps
- No iOS-Safari-specific measurements of worklet cost/jank or of Safari's cross-origin-isolation support version were found.
- Exact current Safari version that honours COOP/COEP for SAB not confirmed.
- Wasm-audio-helpers was not fetched; no verified claims about it.

## 2. Alternatives (AudioBufferSourceNode scheduling, MediaElementAudioSourceNode, MediaStreamTrackGenerator, WebCodecs AudioDecoder)

### Takeaway
For sample-accurate multi-clip audio, WebKit's own media engineer says use BufferSource; media-element-sourced audio does not stay in sync on Safari. MediaStreamTrackGenerator is not available on iOS Safari; AudioDecoder exists only from Safari 26.

### Cited Findings
- WebKit bug 301824 (Safari 26, macOS + iOS): two `<audio>` elements routed via `createMediaElementSource` drift/click; Jer Noble replied there is no spec requirement for media elements to stay in sync and "If you want sample accurate playback, you really need a BufferSource." Status NEW/unresolved. — [WebKit 301824](https://bugs.webkit.org/show_bug.cgi?id=301824)
- MediaStreamTrackGenerator: caniuse shows iOS Safari unsupported through 27.2; a WebKit bug asking for insertable streams on Safari is still open. Mozilla's polyfill post says its approach "requires Safari 26+ which has AudioData support". — [caniuse MSTG](https://caniuse.com/mdn-api_mediastreamtrackgenerator), [WebKit 241124](https://bugs.webkit.org/show_bug.cgi?id=241124), [Mozilla WebRTC blog](https://blog.mozilla.org/webrtc/unbundling-mediastreamtrackprocessor-and-videotrackgenerator/)
- MediaStreamAudioDestinationNode supported on iOS Safari since 11. — [caniuse](https://caniuse.com/mdn-api_mediastreamaudiodestinationnode)
- AudioDecoder: Safari 3.1-18.7 unsupported, 26.0+ supported (iOS same). MDN: not Baseline, secure context + dedicated workers (also window per spec, MDN page says limited). WebCodecs was partial (video only) in Safari 16.4-18.7. — [caniuse AudioDecoder](https://caniuse.com/mdn-api_audiodecoder), [caniuse WebCodecs](https://caniuse.com/webcodecs), [MDN AudioDecoder](https://developer.mozilla.org/en-US/docs/Web/API/AudioDecoder)
- Open WebKit report: multi-channel (16ch) Opus fails in both decodeAudioData and WebCodecs on iOS 18.7/27; a WebM >2ch fix reportedly shipped in STP 240 (not verified against release notes). — [WebKit 327697](https://bugs.webkit.org/show_bug.cgi?id=327697)
- Web.dev's A/V-sync demo itself uses WebCodecs decode for audio and video, plays audio through an AudioWorklet and draws frames to canvas, using `outputLatency` to schedule frames. — [web.dev audio-output-latency](https://web.dev/articles/audio-output-latency)
- A third-party editor (OpenCut) schedules clips about 2 s ahead and waits if decoding falls behind. — [OpenCut audio manager docs](https://www.mintlify.com/OpenCut-app/OpenCut/api/audio-manager) (secondary, docs mirror)

### Inferences
- Scheduling AudioBufferSourceNodes ahead (look-ahead 1-2 s, decoded PCM segments per clip) is sample-accurate and runs on the audio thread, so it survives main-thread stalls as long as nodes are already scheduled. Its weaknesses: memory (PCM for long clips), per-segment `start(when, offset, duration)` clicks at boundaries unless gain-ramped, and rescheduling on every seek/speed change.
- Worklet + ring is better for dynamic mixing (per-clip fades/volume computed in a Worker, speed changes) but needs the worker-side decode/mix to keep ahead.
- Mixing in a Worker can be offloaded to either design; the source-node design requires no Worker mix but needs decoded AudioBuffers (created on main thread or via `new AudioBuffer` + copyToChannel, available only in window/worklet contexts, not workers) [UNVERIFIED: AudioBuffer constructor in workers].

### Gaps
- No primary source for MediaElementAudioSourceNode behaviour specifically on iOS beyond the bug above (also: when routed through Web Audio, element `volume`/gain interplay is known-odd; WebKit bug 151589 exists but was not read).
- Wasm-audio-helpers / Remotion internals not verified.

## 3. iOS specifics

### Takeaway
iOS Safari 16.4+ has `navigator.audioSession`, AudioContext can go `interrupted`, `outputLatency` only arrives in Safari 18.4, and `HTMLMediaElement.volume` is ignored on iOS, so all per-clip gain must live in Web Audio.

### Cited Findings
- `navigator.audioSession` supported on Safari/iOS from 16.4. — [caniuse AudioSession.type](https://caniuse.com/mdn-api_audiosession_type)
- `type` values: auto (default), playback, transient, transient-solo, ambient, play-and-record. MDN page does not cover mute-switch behaviour or effect on Web Audio. — [MDN AudioSession.type](https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type)
- AudioContext.state can become `"interrupted"` in WebKit (e.g. page not visible; screen lock with type "auto"; phone call). TypeScript's AudioContextState lacks "interrupted". — [WebKit 206695](https://bugs.webkit.org/show_bug.cgi?id=206695), [TypeScript issue 61823](https://github.com/microsoft/TypeScript/issues/61823)
- WebKit 261554: AudioContext suspended on backgrounding even with audioSession.type = "playback". — [WebKit 261554](https://bugs.webkit.org/show_bug.cgi?id=261554)
- `outputLatency` on iOS Safari from 18.4 (Chrome 102, Firefox 70); `baseLatency` iOS from 14.5. — [web.dev](https://web.dev/articles/audio-output-latency), [caniuse outputLatency](https://caniuse.com/mdn-api_audiocontext_outputlatency), [caniuse baseLatency](https://caniuse.com/mdn-api_audiocontext_baselatency)
- outputLatency is an estimate and changes when the output device changes (e.g. Bluetooth). — [web.dev](https://web.dev/articles/audio-output-latency), [webkit-dev thread](https://lists.webkit.org/archives/list/webkit-dev@lists.webkit.org/thread/Z3KWW3MGU773WLHZRPHYG56DOVNMALRX)
- Older reports: `getOutputTimestamp` on iOS 15.1 returned values ~10,000x smaller than currentTime (2021, may be fixed); WebKit 232728: `currentTime` ran fast with certain Bluetooth speakers since Safari 15 (resolution unknown). — [Apple forums](https://developer.apple.com/forums/thread/696356), [WebKit 232728](https://bugs.webkit.org/show_bug.cgi?id=232728)
- iOS ignores writes to `HTMLMediaElement.volume` (WebKit protects it from being set; use `muted`). — [WebKit 241657](https://bugs.webkit.org/show_bug.cgi?id=241657), [Apple Safari docs](https://developer.apple.com/library/safari/documentation/audiovideo/conceptual/using_html5_audio_video/Device-SpecificConsiderations/Device-SpecificConsiderations.html)

### Inferences
- Needed: unlock AudioContext inside a user gesture (`resume()`), listen to `statechange` and `audioSession.onstatechange`, on `interrupted`/`suspended` pause the master clock and video and resume only on user action or successful `resume()`.
- On iOS <18.4 there is no outputLatency; use a per-device user/auto-calibrated offset or ignore (Bluetooth ~150-300 ms would be audible) [latency magnitude UNVERIFIED].
- Set `navigator.audioSession.type = "playback"` so the mute switch does not silence audio [mute-switch effect UNVERIFIED in this session; widely reported, spec text not read].

### Gaps
- Autoplay/resume rules, 44.1 vs 48 kHz mismatches (`new AudioContext({sampleRate})` behaviour on iOS), lock-screen/background behaviour specifics and Siri interruptions: no primary source found. Background behaviour only evidenced by WebKit 261554.
- Whether Safari 26/27 fixed the Bluetooth currentTime issue is unknown.

## 4. Safari < 26 without AudioDecoder: decodeAudioData fallback, OfflineAudioContext in Workers

### Takeaway
On Safari 16.4-18.7 audio must be decoded with `decodeAudioData` on the main thread (it is not exposed in workers), typically after demuxing/remuxing the audio track to a decodable container.

### Cited Findings
- AudioDecoder absent in Safari < 26 (see section 2). — [caniuse AudioDecoder](https://caniuse.com/mdn-api_audiodecoder)
- Web Audio in workers is a long-standing open request: WebAudio/web-audio-api issue #2423 asks for AudioContext/OfflineAudioContext in workers; W3C bug 19991 "Enable AudioContext to be created in a Worker" was closed WONTFIX. I did not verify current status. — [Issue 2423](https://github.com/WebAudio/web-audio-api/issues/2423), [W3C bug 19991](https://www.w3.org/Bugs/Public/show_bug.cgi?id=19991)
- Spec defines OfflineAudioContext as sibling of AudioContext, exposed to Window only in the spec listing seen. — [Web Audio API spec](https://www.w3.org/TR/webaudio/)

### Inferences
- Consistent with the above, OfflineAudioContext is not available in workers (the WONTFIX and open issue support this); decodeAudioData is also a BaseAudioContext method, so also window-only. Resampling in a worker therefore needs a hand-written/wasm resampler.
- Chunked decode (decoding fragments of a stream separately) causes clicks/priming-sample gaps at chunk boundaries for lossy codecs (AAC/MP3); mitigate by decoding whole short tracks or overlapping chunks and crossfading a few ms [UNVERIFIED, general knowledge].

### Gaps
- No source for decode cost, memory per minute of PCM (computed: 48 kHz stereo float32 = 384 KB/s ~ 23 MB/min), or Safari-specific remux behaviours (mp4 audio extraction, codec support for decodeAudioData on iOS).

## 5. Audio as master clock for video: drift correction, seeks, loops, speed

### Takeaway
Few primary sources found; the verified pieces are that Remotion seeks media when it drifts from its timeline, and that separate clocks drift even with Web Audio scheduling. The algorithm below is design inference, not sourced.

### Cited Findings
- Remotion (Studio/Player) seeks audio if it gets too far out of sync with Remotion's internal time. — [Remotion audio docs](https://www.remotion.dev/docs/audio) (Remotion's own clock is the master there, i.e. the opposite direction)
- `@remotion/media` `<Audio>` uses Mediabunny for exact audio extraction when rendering. — [Remotion media docs](https://www.remotion.dev/docs/media/audio)
- A case study found devices drifting apart even with Web Audio context-time scheduling. — [web.dev racer sound](https://web.dev/case-studies/racer-sound.md.txt)
- web.dev's sync demo derives video frame display from audio timestamp and outputLatency. — [web.dev](https://web.dev/articles/audio-output-latency)
- Tone.js Transport, Theatre.js, Howler: I found no primary source in this session.

### Inferences
- Master clock: `t = clipStartMedia + (framesPlayed)/sr - outputLatency` (outputLatency where available). Video render loop reads `t` each rAF; no correction of audio; drop/duplicate video frames instead. Audio is never time-stretched to match video.
- Seek: increment generation counter; worklet/Worker discards stale chunks tagged with old generation; fade out ~5-10 ms then flush ring then fade in ~5-10 ms on new position.
- Underrun: freeze master clock (video holds frame), resume when ring refilled above threshold.
- Speed change: resample in the Worker (linear/cubic) with pitch shifting optional; clock advances by speed * frames.
- Loop: treat as a seek at loop point with a short crossfade (equal-power) across the wrap.

### Gaps
- No verified documentation of how Tone.js, Howler, Theatre.js or commercial editors (CapCut web etc.) implement master clock.

## 6. Mixing multiple clips with per-clip volume/fade in a Worker; resampling; per-sample cost

### Takeaway
Nothing quantified from primary sources; the arithmetic is small relative to decode.

### Cited Findings
- Chrome's pattern treats the Worker as the place for heavy audio processing because Worker has broader API surface and Wasm tooling support. — [Chrome: Audio worklet design pattern](https://developer.chrome.com/blog/audio-worklet-design-pattern)

### Inferences
- Mixing cost: N clips * 2 ch * 48,000 samples/s multiply-add = ~100k*N MAC/s, trivial even on low-end ARM in JS (a few % of one core) [estimate, unmeasured]; decode and resample dominate. Precompute gain envelopes per block (linear ramps) instead of per-sample curves.
- Keep Float32Array chunk pools, transfer rather than copy, mix in 0.1-0.25 s blocks, sample-rate convert once at decode to the context rate (query `ctx.sampleRate`; iOS may be 44.1 or 48 kHz [UNVERIFIED]).

### Gaps
- No benchmarks of per-sample mixing/resampling cost on iOS/Android low-end devices were found.
- No evidence on worker timer throttling under iOS low-power mode or backgrounding.
