import { OPENAI_BASE_URL } from "./gateway";
import { BOTH_TERMINALS, type Tool } from "./types";

export const curl: Tool = {
  label: "curl",
  group: "code",
  terminals: BOTH_TERMINALS,
  tips: ["tip1"],
  setup: ({ apiKey, model, terminal }) => {
    const lines =
      terminal === "powershell"
        ? [
            `Invoke-RestMethod -Method Post -Uri "${OPENAI_BASE_URL}/chat/completions" \``,
            `  -Headers @{ Authorization = "Bearer ${apiKey}" } \``,
            `  -ContentType "application/json" \``,
            `  -Body '{"model":"${model}","messages":[{"role":"user","content":"سلام! یه جواب کوتاه بده."}]}'`,
          ]
        : [
            `curl ${OPENAI_BASE_URL}/chat/completions \\`,
            `  -H "Authorization: Bearer ${apiKey}" \\`,
            `  -H "Content-Type: application/json" \\`,
            `  -d '{`,
            `    "model": "${model}",`,
            `    "messages": [{ "role": "user", "content": "سلام! یه جواب کوتاه بده." }]`,
            `  }'`,
          ];
    return { kind: "text", text: lines.join("\n") };
  },
};
