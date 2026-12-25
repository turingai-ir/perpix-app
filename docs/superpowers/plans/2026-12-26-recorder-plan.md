# Teleprompter recorder: fix "reversed" and make it solid

Code: `apps/app/src/features/studio/recorder/` (R below). Versions read from the repo: Capacitor **9.2.1**, mediabunny **1.66.5**, Android minSdk 26. No new dependency.

## 1. Diagnosis

### (a) Mirrored left-right: certain, from code

- `R/camera-stage.tsx` mirrors the preview (`-scale-x-100`) when `facing === "user"`, the default.
- `R/start-recording.ts` records the raw stream and `R/finish-recording.ts` only repacks it. Nothing mirrors the file.
- So every front-camera video is the left-right opposite of what the user saw while recording. Review, canvas and export all show it that way.

### (b) Rotated or upside down: possible, not proven

| Path | State |
|---|---|
| `camera.ts` asks landscape 1920x1080 | Correct request. Engines apply constraints in sensor orientation and hand back an upright picture. A portrait request is the broken one on iOS 26/27 (WebKit 323550). Do not change it. |
| Android WebView MediaRecorder writes the frames | Unknown: upright frames, or sideways frames plus a rotation matrix. Device check decides. |
| `repack()` (mediabunny packet copy) | Keeps the input's transformation matrix (`conversion.ts`). If it throws, the original file is used. Low risk. |
| Probe, canvas (`CanvasSink`), filmstrip, proxy, export | Use `displayWidth/Height` and apply rotation and flip. Low risk. |
| `<video>` playback (`native-video-session.ts`) and Pixi texture upload | Browser applies the matrix. WebGL upload on Android: not verified. |
| Native converter, ffmpeg | Only for files the browser cannot decode; not used for our recordings. |
| Phone turned while recording | **Not handled** (certain gap). The track size changes mid-file; an MP4 track has one size. Outcome on device unknown (stretched, sideways or failed). |

### How to tell them apart on the phone (A54)

1. Hold the phone upright, front camera. Hold a paper with a word and an arrow pointing to the screen's right, and raise your right hand. Record 5 s without turning the phone.
2. Note the preview, then the review screen.
   - Upright, only left and right swapped (hand moves sides): **(a)**.
   - Sideways or upside down: **(b)**.
   - Upright in review but wrong on the canvas or in the export: the studio's render path.
3. Pull the file. On a debug build, with `chrome://inspect` on the WebView, run while on the review screen:
   `const b = await (await fetch(document.querySelector('[role=dialog] video').src)).blob(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 't.mp4'; a.click()`
   If the WebView ignores the download, read it as base64 over DevTools protocol, or find the stored copy with `adb shell run-as ir.perpixai.app find . -newer shared_prefs -size +500k` after "use this video".
4. `ffprobe -v error -show_entries stream=codec_type,codec_name,width,height:stream_side_data=rotation,displaymatrix:stream_tags=rotate -of json t.mp4`
5. `ffmpeg -noautorotate -i t.mp4 -frames:v 1 stored.png` and `ffmpeg -i t.mp4 -frames:v 1 shown.png`.
   - 1080x1920, no side data, `shown.png` upright: rotation is fine.
   - 1920x1080 with rotation ±90, `shown.png` upright: fine, a consumer that ignores the matrix is the bug.
   - `shown.png` sideways: the WebView writes a wrong or no matrix; go to step 7 (rotation guard).
6. Repeat once turning the phone mid-recording, and once with the back camera.

## 2. Decisions

1. **Saved video matches the preview (mirrored) by default for the front camera**, with a switch in the review screen and in recorder settings. Back camera is never mirrored.
   - The user judges the result against what they saw; the complaint is exactly that.
   - CameraX records unmirrored unless the app opts in, and Google recommends `MIRROR_MODE_ON_FRONT_ONLY` to match the preview. iPhone and Samsung offer this as a setting. Instagram/TikTok/CapCut behaviour was not confirmed from a primary source.
   - Cost: writing on a shirt reads backwards when mirrored. The switch's hint says so.
2. **Mirror by MP4 matrix, no re-encode:** `Conversion.init({ input, output, video: { flip: true } })`. mediabunny 1.66.5 copies packets and writes the flip; it composes with any rotation.
   - Risk: a player that ignores a mirrored matrix. Our exports re-encode, so they bake it in. Step 1 proves it in Chromium, A54 and iPhone before anything else. **Fallback if any path ignores it:** bake with `video: { flip: true, allowTransformationMetadata: false }` (WebCodecs re-encode, progress shown).
   - vp8 WebM cannot go into our MP4: hide the switch and keep the file as recorded.
   - Rejected: canvas/insertable-stream recording (CPU and heat for the whole take, throttling); a `flip` field on `VideoObject` (touches painter, Pixi, cutout, mattes, export).
3. **Segments are separate MediaRecorder runs, joined by packet copy.** `pause()/resume()` cannot delete the last part, and WebKit has had pause timing bugs. This also makes crash recovery simple.
4. **Stay on web APIs.** Plugin verdict:

| Option | For | Against |
|---|---|---|
| Web APIs + mediabunny (chosen) | One UI and one pipeline for web, iPhone and Android; no APK growth | No stabilization control; zoom/torch only where reported |
| `@capgo/camera-preview` 9.0.1, MPL-2.0 | Capacitor 9; native recording, audio (off by default), mirrorFrontCamera, stabilization, torch, zoom, focus | No documented pause/resume; native only (web has no recording); preview behind a transparent WebView, so a second recorder UI path and layout issues it documents; adds native code (size not measured) |
| `@capacitor-community/camera-preview` 8.0.2, MIT | peer `>=8.0.2` | Same split, fewer controls |
| Own CameraX plugin | Best: 1080p, stabilization, mirror mode, pause | Android only, two recorders to maintain |

Revisit CameraX only if the A54 quality check fails with web capture (dropped frames, unusable shake, bad exposure).

## 3. Feature set

| In | Why / platform limit |
|---|---|
| Mirror switch | The reported problem |
| Parts: pause, continue, delete last part (text goes back with it) | The biggest help for talking heads. Retaking a middle part is left to the timeline |
| Recording survives the app being killed | 10 minutes of work at stake |
| Countdown 0 / 3 / 5 / 10 | Time to get into place |
| Guides: thirds, eye line, 4:5 feed-safe frame | Overlay only, never in the file |
| Light: torch where `getCapabilities().torch`; on the front camera a warm bright frame | Web cannot raise screen brightness |
| Zoom, only where `getCapabilities().zoom` | Likely absent on some front cameras |
| Mic picker (only if more than one), live level before recording, "no sound" warning | Silent takes are the worst failure |
| Wake lock for the whole camera screen; free-space check | `guardExport` already has the wake lock, only while recording |
| Turning the phone ends the part and says why | Protects the file |

Out, with reason: tap-to-focus and exposure (not dependable on WebView/iOS); 1:1 and 16:9 capture (a guide would promise a crop that does not happen; real cropping needs a re-encode or a crop feature in the studio); resolution/fps choice (1080p30 is the right default); noise toggle (the studio already removes noise afterwards); headphone/volume-button remote (WebView gets no volume keys); extra haptics (buttons already have them; vibration is picked up by the mic).

## 4. Data model

`PrompterSettings` (localStorage, same key; missing fields take defaults):
`mirrorSelfie: boolean = true`, `countdown: 0|3|5|10 = 3`, `guides: boolean = false`, `screenLight: boolean = false`, `micId: string | null = null`.

New IndexedDB database `studio-v2:takes`:
- `takes`: `{ id, userId, createdAt, facing, width, height, mimeType, parts: [{ n, duration, scrollTop }] }`
- `chunks`: key `[takeId, part, index]`, value `Blob` (written per 1 s slice).

IndexedDB, not OPFS `createWritable`: the latter only commits on close, so a killed app would lose the file. One unfinished take at a time. Deleted after it is imported or thrown away; removed on sign-out in `purgeStudioData`. No `VideoObject` change.

## 5. File changes (all under R unless said)

| File | Change |
|---|---|
| `finish-recording.ts` | `finishRecording(parts: Blob[], { mirrored })`. One part: current repack plus flip. Several: `join-parts.ts`. Return `{ file, mirrored }` so the UI knows whether the flip was applied |
| `join-parts.ts` (new) | Read each part with `EncodedPacketSink`, write through `EncodedVideoPacketSource`/`EncodedAudioPacketSource` into one MP4, offsetting by the previous parts' end; keep innate rotation, add flip. Require equal codec, coded size, rotation and decoder `description`; if different, decode and re-encode that join. Never drop a part silently: on failure keep the parts and show an error with retry |
| `start-recording.ts` | Records one part; `onChunk` callback; no wall-clock limit of its own beyond `remaining` seconds; `onstop` still gives the Blob |
| `use-recording.ts` | States `ready, countdown, recording, paused, finishing`; `pause`, `resume`, `deleteLast`, `finish`; total time = sum of parts. Countdown reads the setting and the current stream (not the one captured at start) |
| `take-store.ts` (new) | IndexedDB above: `open`, `addChunk`, `endPart`, `dropLastPart`, `read`, `remove`. Write failure: keep in memory and go on |
| `use-camera.ts`, `camera.ts` | `micId` as `deviceId: { ideal }`; expose the real `facingMode` from `getSettings()` (unknown counts as front); capabilities; `applyZoom`, `applyTorch`; free-space helper (`storage.estimate`, about 0.8 MB/s, needs twice that for joining) |
| `use-orientation-guard.ts` (new) | Listen to the preview's `resize`; if `videoWidth/videoHeight` change while recording, end the part. Block "continue" while the shape differs from the take's, with a message. Also the rotation guard: log `videoWidth`, `videoHeight`, `screen.orientation.type` at the first frame (not `getSettings()`, which is stale until then on iOS) |
| `use-voice.ts` | `wake()` on first tap of the stage; report silence after 3 s of recording |
| `camera-stage.tsx` (195 lines) | Split: `camera-preview.tsx` (video, mirror by real facing, guides, screen light), `record-controls.tsx` (record/pause/delete/done, meter), `camera-tools.tsx` (turn, light, zoom, settings). Camera switch is disabled once a part exists |
| `camera-settings.tsx` (new) | Sheet: countdown, mirror, guides, mic |
| `review-step.tsx` | Mirror switch (front camera only, when possible); toggling re-runs finish from the parts |
| `recorder-dialog.tsx` | Keep the take until "use"; on open, offer to restore an unfinished take; closing with parts asks first |
| `prompter-settings.ts` | New fields and validation |
| `../storage/janitor.ts` | Remove takes in the sign-out purge |
| `shared/i18n/locales/fa.json` | Below; add the same keys to any other locale the i18n compile requires |

Keep the glass budget: controls stay `bg-night/65`, no blur. If `R/start-recording.ts` needs the rotation fallback (device shows sideways files): in `finish-recording.ts`, set `video.rotate` from the observed mismatch between stored shape and the shape seen at recording. Do this only with a reproducing file.

## 6. Texts (`features.studio.recorder.*`)

| Key | Persian |
|---|---|
| mirror | آینه‌ای ذخیره بشه |
| mirrorHint | همون‌جوری که موقع ضبط خودت رو می‌بینی. اگه نوشته‌ای توی تصویره، خاموشش کن. |
| pause | مکث ضبط |
| resume | ادامهٔ ضبط |
| done | تمومه |
| deleteLast | حذف تیکهٔ آخر |
| deleteLastTitle | تیکهٔ آخر پاک بشه؟ |
| deleteLastHint | متن هم برمی‌گرده سر جای قبلش. |
| parts | {{count}} تیکه |
| settings | تنظیمات ضبط |
| countdown | شمارش قبل از ضبط |
| countdownOff | بدون شمارش |
| countdownValue | {{count}} ثانیه |
| guides | خط‌های کمکی |
| guidesHint | فقط روی صفحه‌ست، توی ویدیو نمیفته. |
| light | نور |
| zoom | بزرگ‌نمایی |
| mic | میکروفون |
| noSound | صدایی نمیاد. میکروفون رو چک کن. |
| turned | گوشی چرخید و ضبط مکث شد. مثل اول بگیرش و ادامه بده. |
| lowSpace | جای خالی گوشی کمه. یه کم جا باز کن. |
| restoreTitle | یه ضبط نیمه‌کاره داری |
| restoreHint | می‌خوای ادامه‌ش بدی؟ |
| restore | ادامه می‌دم |
| joinFailed | تیکه‌ها به هم نچسبیدن. دوباره امتحان کن. |
| closeTitle | از ضبط بیرون می‌ری؟ |
| closeHint | ضبطت می‌مونه و دفعهٔ بعد می‌تونی ادامه‌ش بدی. |

## 7. Tests

Unit (`vp test`): settings defaults/validation; part bookkeeping reducer (add, delete last, total time, limit, scroll restore); join offsets and compatibility check (pure functions); space estimate; `take-store` with a fake IndexedDB only if one is already available, otherwise cover in Playwright.

Playwright (`_tests/studio-recorder.spec.ts`, existing fake camera):
- Make the canvas asymmetric: left red, right blue, a green block at the top, size 360x640.
- Mirroring: record, draw the review `<video>` to a canvas, assert left is blue and green is on top; switch mirror off, assert left is red. Repeat on the studio canvas and on one exported frame.
- Back camera (fake reports `facingMode: "environment"`): preview not mirrored, file not flipped.
- Rotation: stored file is taller than wide and green stays on top; change the fake canvas to 640x360 mid-recording and assert the part ends with the message.
- Parts: record, pause, record, delete last, record, done; duration within 0.3 s of the sum, audio present, seekable, plays past the join.
- Crash: record 3 s, reload, restore offered, finished file plays.
- Countdown values; settings kept; sign-out leaves no take.
Note: the bundled Chromium may record WebM; also run this spec once in Chrome stable (`channel: "chrome"`) for the MP4/H.264 path.

Real device (A54 app, A54 Chrome, iPhone Home Screen app):
1. Section 1 steps, front and back, mirror on and off; check review, canvas, export, and the exported file in the gallery.
2. Turn the phone before recording (all four ways) and during.
3. Three parts: listen at the joins for clicks and check lips at the end of a 3 min take.
4. Kill the app mid-part; restore.
5. 10 minutes at once: heat, dropped frames (`ffprobe -show_frames` intervals), memory, file size.
6. Incoming call, lock screen, switch apps, Bluetooth and wired mic.
7. Which of zoom and torch appear per camera.

## 8. Steps (each leaves the app working)

1. **Measure** on the A54 (section 1) before changing code.
2. **Mirror:** flip in `finishRecording`, setting, review switch, real `facingMode`, pixel tests. Check A54 and iPhone; apply the bake fallback if needed. This alone answers the complaint.
3. Orientation guard and its test (rotation fix only if step 1 showed one).
4. Split `camera-stage.tsx` with no behaviour change.
5. Parts: joining, controls, delete last with text rewind.
6. Take store and restore, purge on sign-out, space check, wake lock for the screen.
7. Settings sheet: countdown, guides, mic, level warning, light, zoom.
8. Full checks: `pnpm lint`, `pnpm typecheck`, unit, Playwright, device checklist, `graphify update .`.

## 9. Risks and unverified points

- Mirrored matrix in Chromium WebView, WebGL upload and Safari: not yet tested.
- Joining depends on identical H.264 parameters between runs: expected, not tested on the A54's encoder. AAC priming may leave a few ms of gap per join.
- Recovering a cut-off fragmented MP4 depends on how often the engine emits fragments and on mediabunny reading a truncated tail: test in step 6, drop the last slice if unreadable.
- Zoom, torch and mic labels vary by device.

## Sources

- https://bugs.webkit.org/show_bug.cgi?id=323550
- https://dev.to/lagudafuad/why-your-web-teleprompter-records-sideways-on-iphone-and-the-fix-549m (single author)
- https://developer.android.com/media/camera/camerax/video-capture
- https://github.com/Cap-go/capacitor-camera-preview
- https://issues.chromium.org/issues/40519078
- https://bugs.webkit.org/show_bug.cgi?id=279432
- https://webkit.org/blog/14445/webkit-features-in-safari-17-0/
- https://developer.apple.com/documentation/safari-release-notes/safari-18_4-release-notes
