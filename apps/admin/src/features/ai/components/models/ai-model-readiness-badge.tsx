import { Badge } from "@perpix/ui/components/badge";
import { READINESS_LABEL, readinessIssues } from "../../model/model-readiness";
import type { ModelsRow } from "../../model/types";

export function AiModelReadinessBadge({ row }: { row: ModelsRow }) {
  if (
    row.active_provider_count == null ||
    row.available_provider_count == null
  ) {
    return (
      <Badge size="sm" variant="default">
        —
      </Badge>
    );
  }
  const issues = readinessIssues(row);
  if (issues.length === 0)
    return (
      <Badge size="sm" variant="success">
        آماده فروش
      </Badge>
    );
  return (
    <div className="flex flex-col items-start gap-1">
      {issues.map((issue) => (
        <Badge
          size="sm"
          key={issue}
          variant={
            issue === "providers_unavailable" ? "warning" : "destructive"
          }
        >
          {READINESS_LABEL[issue]}
        </Badge>
      ))}
    </div>
  );
}
