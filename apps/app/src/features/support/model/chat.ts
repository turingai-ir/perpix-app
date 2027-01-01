import type {
  SchemaMessageListAnswerBody,
  SchemaSupportMessageBody,
} from "@/shared/api/api";

export type SupportMessage = Readonly<SchemaSupportMessageBody>;

/** A message that the server has not confirmed yet. `clientKey` stays the same on a retry, so it is sent once. */
export interface OutgoingMessage {
  clientKey: string;
  text: string;
  photo: File | null;
  /** Kept once the photo is uploaded, so a retry does not upload it again. */
  fileUuid: string | null;
  failed: boolean;
}

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const LARGEST_PHOTO = 10 * 1024 * 1024;

export function photoProblem(file: {
  type: string;
  size: number;
}): "type" | "size" | null {
  if (!PHOTO_TYPES.includes(file.type)) return "type";
  return file.size > LARGEST_PHOTO ? "size" : null;
}

export const canSend = (text: string, hasPhoto: boolean) =>
  hasPhoto || text.trim().length > 0;

/** The pages come newest first; the chat reads oldest first. */
export function thread(
  pages: ReadonlyArray<{ items: SchemaMessageListAnswerBody["items"] }>,
  outgoing: readonly OutgoingMessage[],
) {
  const byId = new Map<string, SupportMessage>();
  for (const page of pages) {
    for (const message of page.items ?? []) byId.set(message.uuid, message);
  }
  const messages = [...byId.values()].reverse();
  const delivered = new Set(messages.map((message) => message.client_key));

  return {
    messages,
    waiting: outgoing.filter((message) => !delivered.has(message.clientKey)),
  };
}
