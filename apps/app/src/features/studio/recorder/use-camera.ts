import { useEffect, useState } from "react";

import {
  cameraProblem,
  closeCamera,
  holdRecordingSound,
  openCamera,
  type CameraProblem,
  type Facing,
} from "./camera";

type Camera =
  | { state: "opening" }
  | { state: "open"; stream: MediaStream }
  | { state: "problem"; problem: CameraProblem };

/** Whether there is another camera to turn to; browsers only tell once the first one may be used. */
const countCameras = async (): Promise<number> => {
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices.filter(({ kind }) => kind === "videoinput").length;
};

/** The camera and microphone for as long as this is shown; they are let go the moment it is not. */
export function useCamera(facing: Facing) {
  const [camera, setCamera] = useState<Camera>({ state: "opening" });
  const [cameras, setCameras] = useState(1);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let gone = false;
    let opened: MediaStream | null = null;
    const letSoundGo = holdRecordingSound();
    const open = async () => {
      setCamera({ state: "opening" });
      try {
        const stream = await openCamera(facing);
        if (gone) return closeCamera(stream);
        opened = stream;
        // A call or another app can take the camera or the microphone away while it is open.
        const lost = () => {
          if (!gone) setCamera({ state: "problem", problem: "busy" });
        };
        stream
          .getTracks()
          .forEach((track) => track.addEventListener("ended", lost));
        setCamera({ state: "open", stream });
        const count = await countCameras().catch(() => 1);
        if (!gone) setCameras(count);
      } catch (error) {
        if (!gone) {
          setCamera({ state: "problem", problem: cameraProblem(error) });
        }
      }
    };
    void open();
    return () => {
      gone = true;
      closeCamera(opened);
      letSoundGo();
    };
  }, [facing, attempt]);

  return {
    camera,
    canTurn: cameras > 1,
    retry: () => setAttempt((count) => count + 1),
  };
}
