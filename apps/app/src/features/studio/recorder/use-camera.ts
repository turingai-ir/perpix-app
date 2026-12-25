import { useEffect, useState } from "react";

import {
  cameraProblem,
  closeCamera,
  holdRecordingSound,
  type CameraProblem,
  type Facing,
} from "./camera";
import { capabilitiesOf } from "./camera-devices";
import { openCamera } from "./open-camera";

type Camera =
  | { state: "opening" }
  | { state: "open"; stream: MediaStream; facing: Facing }
  | { state: "problem"; problem: CameraProblem };

/** A torch is only reported by some browsers a moment after the camera opens. */
const LATE_MS = 600;

interface Devices {
  /** Whether there is another camera to turn to; browsers only tell once the first one may be used. */
  cameras: number;
  microphones: MediaDeviceInfo[];
}

async function listDevices(): Promise<Devices> {
  const devices = await navigator.mediaDevices.enumerateDevices();
  return {
    cameras: devices.filter(({ kind }) => kind === "videoinput").length,
    microphones: devices.filter(
      ({ kind, label }) => kind === "audioinput" && label,
    ),
  };
}

/** Which way the camera really faces; a webcam does not say, and then it is as asked. */
const facingOf = (stream: MediaStream, asked: Facing): Facing => {
  const told = stream.getVideoTracks()[0]?.getSettings?.().facingMode;
  return told === "user" || told === "environment" ? told : asked;
};

/** The camera and microphone for as long as this is shown; they are let go the moment it is not. */
export function useCamera(facing: Facing, micId: string | null) {
  const [camera, setCamera] = useState<Camera>({ state: "opening" });
  const [devices, setDevices] = useState<Devices>({
    cameras: 1,
    microphones: [],
  });
  const [hasTorch, setHasTorch] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let gone = false;
    let opened: MediaStream | null = null;
    let late: ReturnType<typeof setTimeout> | undefined;
    const letSoundGo = holdRecordingSound();
    const open = async () => {
      setCamera({ state: "opening" });
      setHasTorch(false);
      try {
        const stream = await openCamera(facing, micId);
        if (gone) return closeCamera(stream);
        opened = stream;
        // A call or another app can take the camera or the microphone away while it is open.
        const lost = () => {
          if (!gone) setCamera({ state: "problem", problem: "busy" });
        };
        stream
          .getTracks()
          .forEach((track) => track.addEventListener("ended", lost));
        const faces = facingOf(stream, facing);
        setCamera({ state: "open", stream, facing: faces });
        const [video] = stream.getVideoTracks();
        const look = () => setHasTorch(capabilitiesOf(video).torch === true);
        look();
        late = setTimeout(look, LATE_MS);
        const found = await listDevices().catch(() => null);
        if (!gone && found) setDevices(found);
      } catch (error) {
        if (!gone) {
          setCamera({ state: "problem", problem: cameraProblem(error) });
        }
      }
    };
    void open();
    return () => {
      gone = true;
      clearTimeout(late);
      closeCamera(opened);
      letSoundGo();
    };
  }, [facing, micId, attempt]);

  return {
    camera,
    canTurn: devices.cameras > 1,
    microphones: devices.microphones,
    hasTorch,
    retry: () => setAttempt((count) => count + 1),
  };
}
