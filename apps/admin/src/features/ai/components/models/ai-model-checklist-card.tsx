import { CircleCheckIcon, CircleXIcon } from "@animateicons/react/lucide";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ChecklistItem } from "../../model/model-checklist";

function StateIcon({ ok }: { ok: boolean | null }) {
  if (ok === null)
    return (
      <span aria-hidden="true" className="size-4 text-center">
        …
      </span>
    );
  return ok ? (
    <CircleCheckIcon aria-hidden="true" className="size-4 text-emerald-600" />
  ) : (
    <CircleXIcon aria-hidden="true" className="size-4 text-destructive" />
  );
}

export function AiModelChecklistCard({ items }: { items: ChecklistItem[] }) {
  const ready = items.every((item) => item.ok === true);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {ready ? "آمادهٔ فروش" : "پیش‌نیازهای فروش"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-2">
              <StateIcon ok={item.ok} />
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
