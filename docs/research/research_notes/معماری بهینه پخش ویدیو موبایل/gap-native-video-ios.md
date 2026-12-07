# Native <video> playback on iOS Safari / Android Chrome for a multi-clip editor (gap-closing notes)

Research date: 2026-12-07. Method: bug pages and archive messages were opened and read via WebFetch. Items marked [search-only] come from search-result summaries and were NOT opened. Large gaps remain (listed per section and at the end).

## 1. iOS hardware decoder pool (WebKit 193449), paused/preloaded videos, preloading best practice

### Takeaway
WebKit bug 193449 ("Multiple playing videos pool needs to be managed by browser") is still NEW/unassigned (last modified 2022-01-31). The only quoted numeric limit (32, iPhone 6) is a reporter's claim, not confirmed by WebKit. No modern iPhone limit and no official preload best practice was found.

### Cited Findings
- Bug 193449 status: NEW, no resolution, assignee Nobody, P2, Severity Critical, Component Media; last modified 2022-01-31 — [WebKit 193449](https://bugs.webkit.org/show_bug.cgi?id=193449)
- Reporter (Ali G, 2019-01-15) claims iOS can only play a fixed number of concurrent videos because decoding is hardware-based; gave 32 for iPhone 6; says paused videos still count and play() beyond the limit fails; asks the browser to evict an existing video — [WebKit 193449](https://bugs.webkit.org/show_bug.cgi?id=193449). The figure was not confirmed by WebKit developers in the thread.
- Frédéric Wang reported a crash on iOS 12.2 beta 1 on hardware (not simulator), suspected in createAVPlayer(), and wondered whether WebKit "should release an existing AVPlayer instead of failing"; the crash was still reported on iOS 13.3 beta (17C5046a) on 2019-11-24 — [WebKit 193449](https://bugs.webkit.org/show_bug.cgi?id=193449)
- Bug 193449 is marked a non-security issue (moved out of Security component 2019-05-22) — same page.
- Related older report: bug 170969 "Limit to number of video elements created, even if old ones are removed" (2017, iOS 10) [search-only; fetch of the pipermail URL returned 403] — [webkit-unassigned archive](https://lists.webkit.org/pipermail/webkit-unassigned/2017-April/769175.html)

### Inferences
- Treat the pool as finite and unknown on current devices: keep the number of live (even paused) <video> elements small and recycle (src reassignment / removeAttribute + load()) rather than creating one per clip. This is an engineering inference, not a verified rule.

### Gaps
- Actual iOS 17/18/26 limit: not found. Whether a paused/preloaded element holds a decoder: only the reporter's 2019 claim; not confirmed by WebKit.
- Best practice for preloading the next clip (preload='auto', poster, hidden element, MediaSource) on iOS: not found in any primary source.
- Android Chrome MediaCodec instance limits: not found.

## 2. Simultaneous muted inline videos on iOS; webkit-dev 2025 thread; Zego conflict

### Takeaway
The 2025 webkit-dev thread confirms a long-standing WebKit policy limiting concurrent AUDIBLE video playback; Jer Noble's reply (2025-05-14) is verified from the archive. Whether many muted inline videos play simultaneously was not directly verified by a primary source.

### Cited Findings
- Thread "Questions about concurrent <video> playback restrictions on Mobile Safari", started April 2025 by Yury Yarashevich (his test: four HLS videos, "Play All" yields effectively one playing, non-deterministic) [search-only summary; the April posts at lists.webkit.org returned HTTP 403 and the hyperkitty thread URL returned an Anubis "Access Denied"] — [pipermail 2025-April/032746](https://lists.webkit.org/pipermail/webkit-dev/2025-April/032746.html)
- Jer Noble reply, Wed 14 May 2025 (read via mail-archive; fetch tool returned a summary, not verbatim text): the restriction on concurrent audible video is a longstanding policy meant to match system behaviour (multiple apps cannot play audible content at once); early iOS required fullscreen for all video with audio and fullscreen is effectively a singleton; he is sympathetic to MediaStream video-conferencing cases but says relaxing the policy for all elements without opt-in would cause poor behaviour on unsophisticated sites; WebKit is investigating assigning an AudioSession per HTMLMediaElement so elements sharing a session can play simultaneously, as an opt-in — [mail-archive msg31006](https://mail-archive.com/webkit-dev@lists.webkit.org/msg31006.html)
- No shipped change, patch, or resolution was found [search-only conclusion].

### Inferences
- The restriction targets audible playback; muted inline playback is probably not blocked by this policy, but that is not stated in what was read. Verify on device. For an editor: keep only the active clip unmuted and mute others, or route audio separately.

### Gaps
- Zego doc claim and the "conflicting claims": not opened/not verified.
- Verbatim text of the original April 2025 post: not retrieved (403/Anubis).
- Muted-simultaneous playback on iOS 17/18/26: not verified by primary source.

## 3. createMediaElementSource on iOS (bugs 260412, 261668, 231656, 266922, 301824)

### Takeaway
The iOS 17 regression (260412 / 261668) was fixed via bug 261414 (committed 2023-09-11, 267871@main). 231656 (HLS) is a duplicate of 180696; 266922 (MSE/MMS sources produce zeros) is still open; 301824 (sync of multiple nodes) is open and Apple says sync is not guaranteed. Routing a plain file/blob <video> through Web Audio appears OK after the fix; HLS/MSE sources are not.

### Cited Findings
- 260412 "REGRESSION (iOS 17 beta): Playing audio from a MediaElementAudioSourceNode silently fails": RESOLVED DUPLICATE of 261414; Jer Noble reported on 2023-09-15 the fix landed in 267871@main; the audio element enters playing state but its time never advances; worked on iOS 16.3 — [WebKit 260412](https://bugs.webkit.org/show_bug.cgi?id=260412)
- 261668 "REGRESSION (iOS 17): AudioContext.createMediaElementSource breaks video playback": video stays on first frame; RESOLVED DUPLICATE of 261414 on 2023-09-21 — [WebKit 261668](https://bugs.webkit.org/show_bug.cgi?id=261668)
- 261414 "[iOS][GPUP] Allow required syscalls": RESOLVED FIXED, commit 267871@main (1499ac30c107), 2023-09-11. The page does NOT name the iOS 17.x release that shipped it — [WebKit 261414](https://bugs.webkit.org/show_bug.cgi?id=261414)
- 231656 (createMediaElementSource with HLS/m3u8 returns zeros in Safari 15; persisted in 15.5 and STP 16.0): RESOLVED DUPLICATE of 180696 (Dec 2022), no fix recorded — [WebKit 231656](https://bugs.webkit.org/show_bug.cgi?id=231656)
- 266922 "MediaElementAudioSourceNode doesn't pass audio sample data to subsequent node if based on MSE": NEW, open; Blob source works, MediaSource source yields zeros; a 2025-08-20 comment reports the same with hls.js using Managed Media Source — [WebKit 266922](https://bugs.webkit.org/show_bug.cgi?id=266922)
- 301824 "Cannot synchronise createMediaElementSource nodes": NEW, open; filed Nov 2025 (macOS and iOS Safari). Jer Noble: no requirement for two media elements to stay in sync (network, decoder, sample-rate differences), recommended AudioBufferSourceNode for sample-accurate playback; reporter in Jan 2026 switched to buffer sources, which "work well on iOS Safari" (drawback: must fetch whole files) — [WebKit 301824](https://bugs.webkit.org/show_bug.cgi?id=301824)

### Inferences
- Per-clip gain via createMediaElementSource on a <video> with a blob/file source is plausible post-2023-09 fix, but no source read confirms the exact iOS version or that it is "safe"; test on iOS 17.x/18/26 hardware. Avoid with HLS/MSE sources. For multi-track sync, Apple guidance favours AudioBufferSourceNode.

### Gaps
- iOS release number containing the 261414 fix: not found.
- Safari 26 specific status of any of these bugs beyond what is on the pages: not found.

## 4. Local files: createObjectURL / OPFS-backed File on iOS Safari

### Takeaway
Blob URL video on iOS 15+ had a Range-header regression (fixed/mitigated in 15.4-era work), and blob-URL problems resurfaced in iOS 17.4.x. Nothing verified on OPFS-backed Files, moov-at-end, or memory ceilings.

### Cited Findings
- Bug 232076 (RESOLVED FIXED), "Safari on iOS cannot play a video from data uri or blob": on iOS 15+ the Range header was missing from blob:// requests so Safari fetched the entire Blob (hundreds of repeated requests); Jer Noble worked around it in bug 232195; Brent Fulgham (2022-02-10) said it should now work; a blob 206 fix checked in 2021-11-03 reached users only in iOS 15.4; a malformed `Range: bytes=4308992-` returning 206 without Content-Range stalled playback on 15.4 (later fixed by bug 238170) — [WebKit 232076](https://bugs.webkit.org/show_bug.cgi?id=232076)
- Workarounds mentioned there: service worker caching; Blob assigned to srcObject needing a valid type (Comment 30) — same page.
- Apple forum report: blob URLs failing on iOS 17.4.1, fix slated for 17.5 beta; workaround: use a <source> element instead of src [search-only] — [Apple Developer Forums 751063](https://developer.apple.com/forums/thread/751063)
- Bug 211295: with blob source each buffering request was close to full file size [search-only] — [WebKit 211295](https://bugs.webkit.org/show_bug.cgi?id=211295)
- Bug 272095 "Seeking troubles on large WebM files in Safari on mac and iOS" (2024) [search-only] — [list archive](https://lists.webkit.org/pipermail/webkit-unassigned/2024-April/1158317.html)

### Inferences
- Prefer MP4/MOV with faststart; always validate on current iOS; keep a `<source>` fallback path for blob URLs.

### Gaps
- OPFS-backed File playback, moov-at-end behaviour, memory behaviour for multi-GB blobs: not found (search returned no moov-atom sources).

## 5. HEVC / H.264 High 10 / 4K / 60fps; rotation metadata in <video> vs canvas

### Takeaway
Codec/resolution support on iOS and Android: not found. For rotation, only older canvas bugs and a 2026 MediaRecorder bug were found.

### Cited Findings
- iOS 12.2: drawing a portrait video to canvas was sideways (desktop and Android Chrome correct), bug 196772 [search-only] — [WebKit 196772](https://bugs.webkit.org/show_bug.cgi?id=196772); related drawImage vertical-video bugs 207096 and 205611 [search-only].
- Bug 323550 (NEW, reported 2026-09-06, last modified 2026-09-25): initially claimed missing rotation metadata on iOS 26.6; revised diagnosis (Comments 3-6): metadata is correct (-90 display matrix) but a portrait MediaRecorder request yields a landscape recording; reproduced on iOS 27.0. Notes WebM cannot carry rotation metadata (Jean-Yves Avenard, bug 290002) — [WebKit 323550](https://bugs.webkit.org/show_bug.cgi?id=323550). (A search-result summary described the original, later-corrected claim; do not rely on it.)

### Inferences
- Do not assume canvas drawImage applies rotation consistently across versions; test, or pre-normalize.

### Gaps
- HEVC/High 10/4K/60 on iOS and Android devices: not found. Current (iOS 17-26) drawImage rotation behaviour: not verified.

## 6. Seek accuracy, seeked timing, requestVideoFrameCallback quirks, A/V drift

### Takeaway
rVFC mediaTime has open Safari accuracy bugs. Historic evidence says `seeked` can fire before the new frame is painted in Safari. No current mobile frame-accuracy measurements or drift data found.

### Cited Findings
- Bug 283448 "[mp4] requestVideoFrameCallback returns for the wrong frame": NEW/open; after `currentTime = 6.009` the callback's mediaTime was 5.976 (second-to-last frame), expected 6.009 (Jean-Yves Avenard) — [WebKit 283448](https://bugs.webkit.org/show_bug.cgi?id=283448)
- Bug 284039 "Unable to achieve frame perfect synchronization with Video Frames": NEW/open, filed 2024-12-04, Safari 17; reporter says rVFC does not reliably fire for each frame, rAF + currentTime not precise enough; 60 FPS MP4 frame-count mismatch; no developer commentary on mediaTime — [WebKit 284039](https://bugs.webkit.org/show_bug.cgi?id=284039)
- web.dev: Safari supports rVFC since 15.4 [search-only]; mediaTime is the frame PTS, presentedFrames counts frames submitted for composition; Chromium's currentTime is backed by the audio clock [search-only] — [web.dev](https://web.dev/articles/requestvideoframecallback-rvfc)
- iOS mediaTime floating-point inaccuracy bug and `seeked` firing before frame displayed (Safari showed t=0 frame where Chrome/Firefox showed t=1) [search-only, old] — see bugs.webkit.org search results (IDs not individually opened).

### Gaps
- fastSeek behaviour today, Chrome Android seek accuracy, long-playback A/V drift: not found.

## 7. Remotion Player, Kapwing and other products: multi-clip <video> structure

### Takeaway
Remotion documents premounting and prefetch trade-offs but nothing mobile-specific. No Kapwing/CapCut engineering evidence found.

### Cited Findings
- Remotion player flicker doc: premounting video (since v4.0.140) is "the most effective solution" for empty frames because video only starts loading when it appears; `pauseWhenBuffering` is on by default for `<Video>`/`<Audio>` from @remotion/media [search-only summary] — [Remotion flicker](https://www.remotion.dev/docs/troubleshooting/player-flicker)
- Remotion playback-issues doc (opened): "Avoid over-aggressive prefetch()-ing and premounting - it will use up resources faster"; recommends pauseWhenBuffering for Html5Audio/Html5Video/OffthreadVideo; no mention of mobile/iOS/Safari/element counts — [Remotion playback issues](https://www.remotion.dev/docs/player/playback-issues)
- Remotion Player pre-mounts silent audio tags for iOS autoplay, played on user interaction (audio, not video) [search-only] — [Remotion Player API](https://www.remotion.dev/docs/player/api)
- IMG.LY CE.SDK docs state video editing is not supported on mobile browsers due to performance [search-only] — [IMG.LY limitations](https://img.ly/docs/cesdk/faq/editor-limitations)

### Gaps
- Kapwing/CapCut Web/others' element structure, swap tricks, reported jank: not found. Remotion GitHub issues not opened.

## 8. Benchmarks: <video> vs WebCodecs on phones

### Takeaway
None found.

### Cited Findings
- Only desktop/adjacent material: WebAV author's WebCodecs timing post (desktop) [search-only] — [hughfenghen](https://hughfenghen.github.io/posts/2024/07/27/webcodecs-performance-benchmark-en); Paul Adenot frame-copy costs [search-only] — [W3C talk](https://w3.org/2021/03/media-production-workshop/talks/paul-adenot-webcodecs-performance.html). Neither compares <video> vs WebCodecs or measures phone battery.

### Gaps
- Mobile CPU/battery comparison: not found.
