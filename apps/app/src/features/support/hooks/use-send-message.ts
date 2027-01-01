import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import type { OutgoingMessage } from "../model/chat";
import { sendMessage, uploadPhoto } from "../services/support-api";
import { SUPPORT_KEY } from "./support-queries";

export function useSendMessage() {
  const client = useQueryClient();
  const [outgoing, setOutgoing] = useState<OutgoingMessage[]>([]);

  const change = useCallback(
    (clientKey: string, patch: Partial<OutgoingMessage>) =>
      setOutgoing((all) =>
        all.map((item) =>
          item.clientKey === clientKey ? { ...item, ...patch } : item,
        ),
      ),
    [],
  );

  const deliver = useCallback(
    async (message: OutgoingMessage) => {
      const { clientKey, photo } = message;
      change(clientKey, { failed: false });
      try {
        let { fileUuid } = message;
        if (photo && !fileUuid) {
          fileUuid = await uploadPhoto(photo);
          change(clientKey, { fileUuid });
        }
        await sendMessage({ clientKey, text: message.text, fileUuid });
        // Read the chat again before the waiting copy goes, so the message does not blink.
        await client.invalidateQueries({ queryKey: SUPPORT_KEY });
        setOutgoing((all) =>
          all.filter((item) => item.clientKey !== clientKey),
        );
      } catch {
        // The app already tells why; the message stays, to be sent again.
        change(clientKey, { failed: true });
      }
    },
    [change, client],
  );

  const send = useCallback(
    (text: string, photo: File | null) => {
      const message: OutgoingMessage = {
        clientKey: crypto.randomUUID(),
        text: text.trim(),
        photo,
        fileUuid: null,
        failed: false,
      };
      setOutgoing((all) => [...all, message]);
      void deliver(message);
    },
    [deliver],
  );

  const discard = useCallback(
    (clientKey: string) =>
      setOutgoing((all) => all.filter((item) => item.clientKey !== clientKey)),
    [],
  );

  return { outgoing, send, retry: deliver, discard };
}
