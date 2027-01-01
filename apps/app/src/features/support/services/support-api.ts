import { apiClient } from "@/shared/api";
import type {
  SchemaMessageListAnswerBody,
  SchemaUnreadRepliesAnswerBody,
} from "@/shared/api/api";

function answer<T>(result: { data?: T; response: Response }): T {
  if (!result.response.ok || result.data === undefined)
    throw new Error(`support request failed: ${result.response.status}`);
  return result.data;
}

export const fetchUnread = async (): Promise<SchemaUnreadRepliesAnswerBody> =>
  answer(await apiClient.GET("/api/v1/support/unread"));

// openapi-fetch's own type of a response loses that `items` is a list.
export const fetchMessages = async (before?: string) =>
  answer(
    await apiClient.GET("/api/v1/support/messages", {
      params: { query: { before } },
    }),
  ) as unknown as SchemaMessageListAnswerBody;

export async function markRead() {
  const { response } = await apiClient.POST("/api/v1/support/messages/read");
  if (!response.ok)
    throw new Error(`support request failed: ${response.status}`);
}

export async function uploadPhoto(photo: File): Promise<string> {
  const form = new FormData();
  form.append("file", photo, photo.name);
  const file = answer(
    await apiClient.POST("/api/v1/support/uploads", {
      body: { file: photo },
      bodySerializer: () => form,
    }),
  );
  if (!file.uuid) throw new Error("the upload named no file");
  return file.uuid;
}

export const sendMessage = async (message: {
  clientKey: string;
  text: string;
  fileUuid: string | null;
}) =>
  answer(
    await apiClient.POST("/api/v1/support/messages", {
      body: {
        client_key: message.clientKey,
        text: message.text,
        file_uuid: message.fileUuid,
      },
    }),
  );
