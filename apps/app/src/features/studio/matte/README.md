# matte

Person segmentation for "text behind the subject". Runs in the browser; nothing is sent anywhere.

- `segmenter.ts` loads `@mediapipe/tasks-vision` (npm, pinned to 1.3.0, Apache-2.0) with the CPU delegate. The wasm runtime and the model are files of this app, served from our own origin. Load it from a **module Worker**: the runtime's module build cannot be loaded as a classic script on the main thread.
- `selfie_segmenter.tflite` is the MediaPipe Selfie Segmenter model (float16, 249,537 bytes, sha256 `191ac9529ae506ee0beefa6b2c945a172dab9d07d1e802a290a4e4038226658b`), Apache-2.0, from `storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/`. It is not in the npm package, so it is kept here.

Measured in Chrome on a desktop: load about 0.2 s, 14 to 16 ms per frame at 256 pixels. Not yet measured on a phone.
