export interface Microphone {
  deviceId: string;
  /** Its name; null for the phone's own, whose names are about the speaker and mean nothing here. */
  label: string | null;
}

/** What Android calls the phone's own microphone, once for each way it can play sound. */
const OWN = /^(speakerphone|headset earpiece)$/i;

/** The microphones worth choosing between: the phone's own one once, and each one that is connected. */
export function microphoneChoices(
  devices: readonly Pick<MediaDeviceInfo, "deviceId" | "label">[],
): Microphone[] {
  const own = devices.find(({ label }) => OWN.test(label));
  const others = devices.filter(({ label }) => !OWN.test(label));
  return [
    ...(own ? [{ deviceId: own.deviceId, label: null }] : []),
    ...others.map(({ deviceId, label }) => ({ deviceId, label })),
  ];
}
