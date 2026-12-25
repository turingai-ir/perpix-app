import { closeCamera, openStream, type Facing } from "./camera";
import {
  backCameras,
  findBackCamera,
  focusContinuously,
  rememberCamera,
  rememberedCamera,
} from "./camera-devices";

async function openBack(micId: string | null): Promise<MediaStream> {
  const facing = "environment";
  const known = rememberedCamera();
  if (known) {
    try {
      return await openStream({ facing, cameraId: known, micId });
    } catch {
      // The browser gave the cameras new names, or that one is gone.
      rememberCamera(null);
    }
  }
  const first = await openStream({ facing, micId });
  const given = first.getVideoTracks()[0]?.getSettings?.().deviceId;
  const devices = await backCameras().catch(() => []);
  if (devices.length < 2) return first;
  // A phone opens one camera at a time, so this one is let go while the others are looked at.
  closeCamera(first);
  const main = await findBackCamera(devices).catch(() => null);
  try {
    const cameraId = main ?? given;
    const stream = await openStream({ facing, cameraId, micId });
    // The browser's own choice is kept too, so the cameras are only looked through once.
    rememberCamera(cameraId ?? null);
    return stream;
  } catch {
    return openStream({ facing, micId });
  }
}

/** The camera that faces `facing`: of several back cameras, the main one where it can be told. */
export async function openCamera(
  facing: Facing,
  micId: string | null,
): Promise<MediaStream> {
  const stream =
    facing === "environment"
      ? await openBack(micId)
      : await openStream({ facing, micId });
  await focusContinuously(stream);
  return stream;
}
