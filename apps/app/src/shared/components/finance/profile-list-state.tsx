import { ReceiptTextIcon } from "@animateicons/react/lucide";

import { EmptyState } from "@perpix/ui/components/empty-state";
import ErrorSection from "@/shared/components/error-section";
import LoadingSection from "@/shared/components/loading-section";

export function ProfileListLoading() {
  return (
    <div
      className="flex min-h-72 items-center justify-center"
      role="status"
      aria-busy="true"
    >
      <LoadingSection variant="list" />
    </div>
  );
}

type ProfileListErrorProps = {
  onRetry: () => void;
};

export function ProfileListError({ onRetry }: ProfileListErrorProps) {
  return (
    <div className="flex min-h-72 items-center justify-center">
      <ErrorSection onRetry={onRetry} />
    </div>
  );
}

type ProfileListEmptyProps = {
  title: string;
};

export function ProfileListEmpty({ title }: ProfileListEmptyProps) {
  return (
    <EmptyState
      role="status"
      className="min-h-64"
      icon={<ReceiptTextIcon />}
      title={title}
    />
  );
}
