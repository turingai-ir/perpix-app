# Native HTMLVideoElement (+ requestVideoFrameCallback) as the mobile timeline-preview engine

Scope note: research was limited to ~15 tool calls. Most findings are WebKit bugzilla entries, older than late 2026, with no confirmed current status. Every item is marked "(older)" or "(unverified current)" where relevant. Nothing was benchmarked first-hand. No primary source was found for several sub-questions; those are under Gaps.

## 1. iOS Safari restrictions (multi-video, autoplay, volume, WebAudio, decoder limits)

### Takeaway
iOS Safari gates playback by policy (muted or user-gesture, `playsinline`) and by a hardware-decoder pool that fails `play()` rather than evicting. `volume` is not settable on iOS, and routing a video through `createMediaElementSource` has a history of breaking playback. A multi-track editor should expect to mute video elements, mix audio itself, and keep the number of live elements small.

### Cited Findings
- iOS 10 policy: `play()` without a user gesture works only if the source has no audio track or `muted` is true. Otherwise the promise rejects. A gesture means `touchend`/`click`/`dblclick`/`keydown`. `canplaythrough` does not count. — [WebKit blog, New video policies for iOS](https://webkit.org/blog/6784/new-video-policies-for-ios/) (older, 2016, but still the canonical policy text)
- A video that is unmuted or gains an audio track without a gesture is paused. — same source
- `playsinline` is needed on iPhone to avoid auto-fullscreen. `webkit-playsinline` was unprefixed to `playsinline`. — same source
- Muted autoplay is only honoured while the element is visible; autoplaying videos pause when scrolled out of the viewport. This applies to the `autoplay` attribute, and `play()` may be called off-screen. — same source
- Hardware decoder pool: a WebKit bug says iOS decodes in hardware and only a fixed number of videos can exist at once. The reporter gives 32 for an iPhone 6 and does not know newer devices. Paused videos still hold a decoder. The (x+1)th `play()` fails instead of evicting. Reproduces on device, not in the simulator. Status NEW/unassigned, a crash was reported on iOS 12.2 and 13.3 betas. No workaround; apps must manage the pool themselves. — [WebKit bug 193449](https://bugs.webkit.org/show_bug.cgi?id=193449) (older, 2019; the 32 figure is a single reporter's claim for one device)
- A 2025 webkit-dev thread says the restriction on multiple audible videos is still in effect on iOS. Jer Noble suggested that elements sharing a single AudioSession are a good signal that they can play simultaneously. — [webkit-dev, April 2025](https://lists.webkit.org/pipermail/webkit-dev/2025-April/032746.html) (known only through search-result snippets; the page returned 403 on fetch, so the exact wording is unverified)
- A Zego doc claims iOS 14+ Safari has no such restriction, and suggests muting all videos then unmuting to get simultaneous audible playback. This conflicts with the 2025 WebKit thread and is a vendor doc, not a primary source. — [Zego](https://www.zegocloud.com/docs/real-time-video-web/best-practice/safari-multiple-video-restriction)
- `volume` on iOS: Apple docs say volume is user-controlled only on iOS, and `muted` works. Bug history: a 2014 WebKit bug proposed ignoring volume writes on iOS, and a 2017 comment says volume changes are unsupported. A 2022 WebKit commit replaced the `PLATFORM(IOS_FAMILY)` guard with `HAVE(MEDIA_VOLUME_PER_ELEMENT)`. A media-chrome discussion reports volume still not applying on iOS 17.4.1. — [Apple iOS considerations](https://developer.apple.com/library/safari/documentation/audiovideo/conceptual/using_html5_audio_video/Device-SpecificConsiderations/Device-SpecificConsiderations.html), [WebKit bug 241657](https://bugs.webkit.org/show_bug.cgi?id=241657), [media-chrome discussion 913](https://github.com/muxinc/media-chrome/discussions/913)
- Apple's same page says `playbackRate` is not supported on iOS. This is old (iOS 7-era docs). Current behaviour is unverified; modern Safari does support `playbackRate`, but I did not confirm it from a primary source. — [Apple iOS considerations](https://developer.apple.com/library/safari/documentation/audiovideo/conceptual/using_html5_audio_video/Device-SpecificConsiderations/Device-SpecificConsiderations.html)
- `createMediaElementSource` on iOS: bug 260412 (audio from a MediaElementAudioSourceNode silent on the iOS 17 beta, reporter says projects have avoided it on iOS back to 2020). Bug 261668 (iOS 17: video proxied through `createMediaElementSource` stuck on first frame). Bug 231656 (HLS source not routed). Bug 266922 (MediaSource-backed element's samples don't reach downstream nodes, while a Blob source works). Bug 203435 was an iOS 13 regression. — [260412](https://bugs.webkit.org/show_bug.cgi?id=260412), [261668](https://bugs.webkit.org/show_bug.cgi?id=261668), [231656](https://bugs.webkit.org/show_bug.cgi?id=231656), [266922](https://bugs.webkit.org/show_bug.cgi?id=266922), [203435](https://bugs.webkit.org/show_bug.cgi?id=203435). Current status of these was not checked.
- Android Chrome: no documented fixed limit on simultaneous video elements found. Chromium switched small (<360p) video on Android to software libvpx decoding partly to save hardware codec instances, citing stability with many MediaCodecs. — [Chromium code review 2173593002](https://codereview.chromium.org/2173593002) (older; I only saw the search snippet)

### Inferences
- For a multi-track preview, treat 2 to 4 live video elements as the safe design target on iOS, and release (`removeAttribute('src'); load()`) clips that are not near the playhead. This is inference from bug 193449, not a measured limit.
- Keep video elements `muted` and mix audio via a separate path (WebAudio from decoded buffers or one dedicated audio element), since iOS ignores `volume` and `createMediaElementSource` has had regressions.
- Because each clip needs its own gestureless `play()`, start playback inside the user's tap handler and keep elements muted.

### Gaps
- Background-tab / app-backgrounding behaviour for `<video>` on iOS and Android: no source found.
- Memory per `<video>` element on iOS/Android: no figures found.
- Current (iOS 17 to 26) hardware decoder instance counts on newer iPhones: not found. Only the iPhone 6 / 32 anecdote.
- Whether `volume` works per-element on any current iOS release: unresolved, since the 2022 commit hints at capability gating.
- Whether the 2025 webkit-dev thread produced a shipped change: unknown.

## 2. Seek accuracy and latency, requestVideoFrameCallback

### Takeaway
`currentTime` seeking is asynchronous, can snap to keyframes depending on codec and browser, and is not guaranteed frame-accurate. `requestVideoFrameCallback` (Safari 15.4+, Chrome 83+) gives per-frame `mediaTime` and `presentedFrames`, which is the right clock for overlay sync during playback but not a seek-accuracy fix.

### Cited Findings
- rVFC support: Chrome 83, Edge 83, Firefox 132, Safari 15.4. Feature test: `'requestVideoFrameCallback' in HTMLVideoElement.prototype`. — [web.dev rVFC article](https://web.dev/articles/requestvideoframecallback-rvfc)
- Metadata fields: `presentationTime`, `expectedDisplayTime`, `width`/`height`, `mediaTime` (PTS on the `currentTime` timeline), `presentedFrames` (count submitted for composition, used to detect missed frames), `processingDuration`. — same source
- Callback rate is the lesser of video fps and display refresh. It is best effort, since it runs on the main thread while compositing is on the compositor thread. It may be one vsync late (about 16 ms at 60 Hz). — same source
- In Chromium `currentTime` is driven by the audio clock, while `mediaTime` is taken directly from the frame PTS. The article states "the video element does not guarantee frame-accurate seeking" and points to WebCodecs. — same source
- Browser-specific rVFC fidelity: I found no source on whether Safari/iOS populates `mediaTime`/`presentedFrames` identically to Chromium. Treat as unverified.
- `fastSeek()` seeks to the previous I-frame, so it is fast but not exact (WebKit comment). Firefox's version always seeks to the keyframe before the target. — [WebKit bug 52697 area / W3C bug 14851 results](https://www.w3.org/Bugs/Public/show_bug.cgi?id=14851), [Mozilla bug 1193124](https://bugzilla.mozilla.org/show_bug.cgi?id=1193124) (older; I only saw snippets)
- WebKit bug reports state Safari is not always seeking to the correct frame when frame-accurate seeking is attempted. — [WebKit bug 200949](https://bugs.webkit.org/show_bug.cgi?id=200949) (that bug is about MSE seeks; an adjacent MSE report says Safari showed the t=0 frame after setting `currentTime=1.0` where Chrome/Firefox showed t=1s). Neither is a regular-file iOS result.
- iOS/iPadOS stutter for several seconds after a manual seek, reproducible in the native player, per WebKit bug discussion cited by Remotion docs searches. — [WebKit bug 200949](https://bugs.webkit.org/show_bug.cgi?id=200949); the search summary is a secondary read.
- Seek behaviour described in a practitioner research doc: assigning `currentTime` during an in-flight seek cancels and restarts it (scrub lag). With several `<video>` elements, each fires `seeked` at a different time, which can cause visible tearing. A smooth-seek pattern queues at most one pending seek. 33 ms and 50 ms are used as sync-correction thresholds. The doc has no benchmarks and no iOS-specific data. — [ripley video-scrubbing research](https://github.com/roman01la/ripley/blob/master/docs/video-scrubbing-webcodecs-research.md) (secondary, single-author notes)
- WebCodecs: needs a demuxer (e.g. mp4box.js), decodes from the preceding keyframe to the target, and frames must be `close()`d. Support noted as Chrome/Edge 94+, Safari 16.0+, Firefox 130+. — same ripley doc (secondary). The Bee Web Dev article warns that WebCodecs resources are unmanaged memory and can crash browsers on mobile (secondary blog). — [Bee Web Dev](https://beeweb.dev/blog/post.php?slug=beyond-the-canvas-integrating-webcodecs-and-video-processing-pipelines-for-browser-based-video-editing-tools&lang=hr)
- Remotion's Player docs: frames can be empty while video loads; recommended mitigation is pausing the Player while media buffers (to become default in 5.0), and they flag mobile power-saving modes that can ignore the signal. — [Remotion player flicker](https://remotion.dev/docs/troubleshooting/player-flicker)

### Inferences
- A hybrid is justified when the product needs exact-frame stills while paused (trim handles, split points, thumbnails). During play, native `<video>` and rVFC give hardware-decoded smooth motion at lower power and memory than a JS decode loop.
- Use `mediaTime` (not `currentTime`) to drive overlay/caption sync, and use `presentedFrames` deltas to detect drops.
- Cheap mitigation for imprecise seeks: re-encode or keep keyframe-dense proxies (e.g. short GOP) for editing. That is a design inference, not a sourced claim.

### Gaps
- No measured seek latency numbers for Safari vs Chrome on real iOS/Android devices.
- No primary source on how `seeked` precision differs between Safari and Chrome for a local MP4 with a long GOP.
- Safari 26 specific changes to media seek or rVFC: not found.

## 3. Multi-clip sequencing, drift, playbackRate, codecs and rotation

### Takeaway
Gapless cuts need a pre-seeked, paused, hidden second element swapped in at the boundary. I found no authoritative source for the technique, so it is inference from the policy and decoder-pool findings. Sync drift handling is typically a primary-element-drives-secondary rVFC loop with thresholds.

### Cited Findings
- Primary-driven sync pattern (one track's rVFC `mediaTime` drives secondary elements) with 33 ms / 50 ms correction thresholds, as described in a practitioner doc. — [ripley doc](https://github.com/roman01la/ripley/blob/master/docs/video-scrubbing-webcodecs-research.md) (secondary)
- Each element pays a decoder cost even when paused (see section 1), so pre-loaded clips consume pool slots. — [WebKit bug 193449](https://bugs.webkit.org/show_bug.cgi?id=193449)
- Rotation: a WebKit report says iPhone video recorded with a 180 degree rotation displays correctly in a `<video>`, but `drawImage` to canvas only draws the frame at `currentTime = 0`. No resolution found. — [WebKit bug 205611](https://bugs.webkit.org/show_bug.cgi?id=205611) (older; I only saw a snippet; the exact conclusion is unverified)
- An Apple Developer Forums post reports an iOS 26.6 MediaRecorder file losing its rotation flag. — [Apple forum thread 844826](https://developer.apple.com/forums/thread/844826) (single report, from a snippet)

### Inferences
- Swap pattern: keep the next clip's element paused at its in-point (with `muted`, `playsinline`), start it a frame or two early, and swap visibility on rVFC. Expect a visible hitch on cold decoders; this is unverified.
- Differing codecs/rotation per clip are handled by the browser per element for display. The risk is in the canvas/WebGL path, where rotation and color metadata have had bugs.

### Gaps
- No source for measured A/V drift on mobile, or for `playbackRate` limits (min/max, audio pitch) on iOS and Android.
- No sources on gapless element-swap latency.
- Mixed-codec behaviour (H.264 vs HEVC vs VP9/AV1) per platform decoder: not covered.

## 4. Transforms, canvas/WebGL, overlays

### Takeaway
CSS transforms on the `<video>` element are the cheap path (compositor-driven, no readback). Uploading video to WebGL on iOS has a history of slow paths and regressions. Per-frame overlay sync is possible with rVFC but may be one vsync late.

### Cited Findings
- iOS WebGL video-to-texture: a 2014 report found uploads far too slow (iPad 3 at 2 to 3 FPS). An iOS 14 beta regression fell back to software conversion. An iOS 15.0 report showed about 60 ms per frame on iPhone 12 Pro Max vs 4.2 ms on iOS 14.6 (fixed per bug 227081). A 2021 measurement shows `texImage2D` from a camera video at 6.9 ms on iPhone 12 Pro iOS 14.4.2, against 0.4 ms from an ArrayBufferView. ImageBitmap and 2D-canvas intermediates were reported slower. RGBA is recommended over RGB. — [216250](https://bugs.webkit.org/show_bug.cgi?id=216250), [226830](https://bugs.webkit.org/show_bug.cgi?id=226830), [227081](https://bugs.webkit.org/show_bug.cgi?id=227081), [135387](https://bugs.webkit.org/show_bug.cgi?id=135387) (all older, 2014-2022; the 6.9 ms figure is for a getUserMedia stream, not a file)
- rVFC callbacks may be one vsync late, so DOM/canvas overlays updated in the callback can appear one frame after the video frame. Compare `expectedDisplayTime` with `now` to check. — [web.dev rVFC article](https://web.dev/articles/requestvideoframecallback-rvfc). The article's "five to ten microseconds" threshold looks like a typo; verify.
- HDR/HEVC 10-bit: iPhone HDR is HEVC 10-bit; WebKit bugs cover bit depth reporting and wide-gamut `drawImage` into display-p3 canvases. — [Apple TN3145](https://developer.apple.com/documentation/technotes/tn3145-hdr-video-metadata.md), [WebKit 282299](https://bugs.webkit.org/show_bug.cgi?id=282299), [229025](https://www2.webkit.org/show_bug.cgi?id=229025) (snippets only; conclusions not verified)

### Inferences
- Positioning, scale, rotation, opacity via CSS on the element keeps frames on the platform video layer path. Crop can be done with `clip-path`/`overflow` or `object-view-box`. Effects needing pixels (blend modes, filters) force canvas/WebGL and bring the iOS upload cost above. These are design inferences, not sourced.
- Captions as DOM/canvas over the video, driven by `mediaTime`, are simpler than burning them into a WebGL pass during preview.

### Gaps
- No current (iOS 17 to 26, Android) texImage2D / `drawImage(video)` benchmarks.
- No source on Android Chrome video-to-WebGL cost.
- CSS-transform-on-video behaviour (e.g. rotation or filter forcing off the fast path) on iOS: not found.

## 5. Local files (Blob/OPFS), range requests, moov position, HEVC/10-bit/4K

### Takeaway
I found no primary source in this pass for local-file specifics. Blob-URL source worked where MSE failed for WebAudio routing, and moov-atom, HEVC, and 4K behaviour on mobile remain unverified.

### Cited Findings
- A MediaSource-backed element's samples did not reach downstream WebAudio nodes, while a Blob source worked. — [WebKit bug 266922](https://bugs.webkit.org/show_bug.cgi?id=266922)
- Small (<360p) video on Android uses software decode in Chromium to conserve hardware codec instances. — [Chromium code review 2173593002](https://codereview.chromium.org/2173593002) (older)
- iPhone HDR capture is HEVC 10-bit. — [Apple TN3145](https://developer.apple.com/documentation/technotes/tn3145-hdr-video-metadata.md)
- A 480p proxy for scrubbing is suggested in practitioner notes. — [ripley doc](https://github.com/roman01la/ripley/blob/master/docs/video-scrubbing-webcodecs-research.md)

### Inferences
- Proxy files (low-res, short GOP, faststart) probably help both seeking and decoder load. Unsourced beyond the proxy suggestion.

### Gaps
- moov-at-end behaviour and range requests with Blob/File on iOS and Android: not researched.
- OPFS `File` as `URL.createObjectURL` source on iOS: no source.
- HEVC support matrix on Android Chrome / Samsung Internet; 4K and 10-bit decode limits per device: no source.

## 6. Real products and open-source editors using `<video>` for preview

### Takeaway
Evidence is thin. Remotion's Player (a `<video>`-based preview) documents flicker/empty-frame issues and mobile caveats; other sources recommend `<video>` for previews and WebCodecs for export, or WebCodecs for scrubbing. I did not verify specific products such as CapCut web, Canva, Clipchamp, OpenCut, or Diffusion Studio.

### Cited Findings
- Remotion Player: empty frames while media loads (Player/Studio only, not renders). Mitigations are pausing during buffering, prefetching, and mobile power-saving caveats. — [Remotion player flicker](https://remotion.dev/docs/troubleshooting/player-flicker)
- Remotion advises OffthreadVideo for non-seekable media but notes Player/Studio playback problems may remain. — [Remotion non-seekable media](https://www.remotion.dev/docs/non-seekable-media)
- Hybrid recommendation: use `HTMLVideoElement` for non-frame-accurate previews and reserve WebCodecs for export. — [freeCodeCamp WebCodecs handbook](https://www.freecodecamp.org/news/the-webcodecs-handbook-native-video-processing-in-the-browser/) (a tutorial, not a product report)
- WebCodecs alone is not an editor; compositing and rendering layers are needed on top. — [img.ly](https://img.ly/blog/javascript-video-editing-guide/) (vendor blog). Firefox for Android lacks WebCodecs support per the same source (date unclear; verify for late 2026).
- lossless-cut (desktop Electron) uses `<video>` with queue-at-most-one smooth seek and native ffmpeg for thumbnails. — [ripley doc summary](https://github.com/roman01la/ripley/blob/master/docs/video-scrubbing-webcodecs-research.md) (secondhand)
- A practitioner reports precise WebCodecs seeking took substantial graphics/video engineering effort. — [Medium, sasmaster](https://sasmaster.medium.com/video-processing-on-the-web-36347ef11118) (opinion)

### Inferences
- The common industry shape is `<video>` for realtime playback, with a frame-exact path (WebCodecs, or pre-extracted frames) for paused scrubbing and export. Supported only by the secondary sources above.

### Gaps
- No first-party engineering posts from shipping editors (CapCut, Clipchamp, Canva, Veed, Kapwing) were found. Their problem reports are unknown.
- No GitHub issue evidence from open-source editors (OpenCut, Omniclip, Diffusion Studio) was gathered.

## Source-quality caveat for the report writer
- Primary: WebKit blog, web.dev (Chrome team), Apple docs, WebKit bugzilla, Remotion docs.
- Secondary or weak: Zego, ripley notes, freeCodeCamp, Bee Web Dev, img.ly, Medium.
- Several items rest on search-result snippets only (webkit-dev 2025 thread, Chromium code review, W3C/Mozilla bugs, WebKit bugs 205611/282299/229025, Apple forum 844826). Treat them as leads to confirm before design decisions.
- Most WebKit bugs are 2014 to 2023. The current status on iOS 26 is unverified for nearly all of them.
