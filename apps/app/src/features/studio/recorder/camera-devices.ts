import { isBackLens, pickBackCamera, type Lens } from "./pick-camera";

/** The camera found to be the main back one, so the lenses are only looked through once. */
const KEY = "studio-v2:back-camera";
/** Some browsers only tell what a camera can do a moment after it is opened. */
const SETTLE_MS = 500;

/** What the DOM's types leave out of a camera's capabilities. */
export type CameraCapabilities = MediaTrackCapabilities & {
  torch?: boolean;
  focusMode?: string[];
};

export const capabilitiesOf = (
  track: MediaStreamTrack | undefined,
): CameraCapabilities => track?.getCapabilities?.() ?? {};

export function rememberedCamera(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function rememberCamera(deviceId: string | null): void {
  try {
    if (deviceId) localStorage.setItem(KEY, deviceId);
    else localStorage.removeItem(KEY);
  } catch {
    // It is looked for again next time.
  }
}

const lensOf = (
  { deviceId, label }: MediaDeviceInfo,
  can: CameraCapabilities,
): Lens => ({
  deviceId,
  label,
  torch: can.torch === true,
  continuousFocus: can.focusMode?.includes("continuous") ?? false,
});

/** Opens one camera for a moment to see what it can do. */
async function look(device: MediaDeviceInfo): Promise<Lens> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { deviceId: { exact: device.deviceId } },
    });
    await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));
    const can = capabilitiesOf(stream.getVideoTracks()[0]);
    stream.getTracks().forEach((track) => track.stop());
    return lensOf(device, can);
  } catch {
    return lensOf(device, {});
  }
}

/** The cameras that face away. Devices only have names once the camera may be used. */
export async function backCameras(): Promise<MediaDeviceInfo[]> {
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices.filter(
    (device) => device.kind === "videoinput" && isBackLens(device),
  );
}

/**
 * The main one of several back cameras, or null to leave the choice to the browser. Call with no camera open: a phone
 * opens one at a time.
 */
export async function findBackCamera(
  devices: readonly MediaDeviceInfo[],
): Promise<string | null> {
  const lenses: Lens[] = [];
  for (const device of devices) {
    const told = (
      device as { getCapabilities?: () => CameraCapabilities }
    ).getCapabilities?.();
    const enough = told && ("torch" in told || "focusMode" in told);
    lenses.push(enough ? lensOf(device, told) : await look(device));
  }
  return pickBackCamera(lenses);
}

/** Keeps the picture in focus by itself, where the camera can. */
export async function focusContinuously(stream: MediaStream): Promise<void> {
  const [track] = stream.getVideoTracks();
  if (!capabilitiesOf(track).focusMode?.includes("continuous")) return;
  await track
    .applyConstraints({
      advanced: [{ focusMode: "continuous" } as MediaTrackConstraintSet],
    })
    .catch(() => {});
}
