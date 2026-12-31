export const CAMERA_MOVES = [
  { id: "static", text: "Static camera, locked-off shot." },
  { id: "in", text: "Slow camera push-in toward the subject." },
  { id: "out", text: "Slow camera pull-out away from the subject." },
  { id: "left", text: "Smooth camera pan to the left." },
  { id: "right", text: "Smooth camera pan to the right." },
  { id: "up", text: "Smooth camera crane up." },
  { id: "follow", text: "The camera follows the subject." },
  { id: "orbit", text: "The camera orbits around the subject." },
] as const;

export type CameraMoveId = (typeof CAMERA_MOVES)[number]["id"];

/** These modes take their movement from the file they are given. */
const MODES_WITH_OWN_MOVEMENT = new Set([
  "audio_driven_video",
  "motion_control",
  "video_edit",
  "video_to_video",
]);

export const supportsCameraMove = (mode: unknown): boolean =>
  !MODES_WITH_OWN_MOVEMENT.has(String(mode ?? ""));

export const getCameraMoveText = (id: CameraMoveId): string =>
  CAMERA_MOVES.find((move) => move.id === id)?.text ?? "";

/** Adds the movement to the prompt; an older one, from an edited request, gives way to it. */
export function withCameraMove(
  prompt: string,
  id: CameraMoveId | undefined,
): string {
  if (!id) return prompt;
  let subject = prompt.trimEnd();
  for (const { text } of CAMERA_MOVES) {
    if (subject.endsWith(text)) {
      subject = subject.slice(0, -text.length).trimEnd();
    }
  }
  return [subject, getCameraMoveText(id)].filter(Boolean).join("\n");
}
