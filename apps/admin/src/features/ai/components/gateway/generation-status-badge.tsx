import {
  TriangleAlertIcon,
  CircleCheckIcon,
  ClockIcon,
  RefreshCwIcon,
  CircleXIcon,
} from "@animateicons/react/lucide";
import { Badge } from "@perpix/ui/components/badge";
import type { GenerationStatusEnum } from "../../model/types";
import { GENERATION_STATUS_LABELS } from "./generation-status-labels";

export function GenerationStatusBadge({
  status,
}: {
  status: GenerationStatusEnum;
}) {
  const label = GENERATION_STATUS_LABELS[status];
  switch (status) {
    case "COMPLETED":
      return (
        <Badge size="sm" variant="success">
          <CircleCheckIcon className="size-3" />
          {label}
        </Badge>
      );
    case "SUBMITTING":
    case "WAITING_RESULT":
    case "PROCESSING_OUTPUT":
      return (
        <Badge size="sm" variant="info">
          <RefreshCwIcon className="size-3 animate-spin" />
          {label}
        </Badge>
      );
    case "PENDING":
      return (
        <Badge size="sm" variant="subtle">
          <ClockIcon className="size-3" />
          {label}
        </Badge>
      );
    case "NEEDS_REVIEW":
      return (
        <Badge
          size="sm"
          variant="outline"
          className="border-warning text-warning"
        >
          <TriangleAlertIcon className="size-3" />
          {label}
        </Badge>
      );
    case "FAILED":
      return (
        <Badge size="sm" variant="destructive">
          <CircleXIcon className="size-3" />
          {label}
        </Badge>
      );
  }
}
