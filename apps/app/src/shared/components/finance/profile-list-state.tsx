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
    <div
      className="flex min-h-64 items-center justify-center px-6 text-center text-subhead text-muted-foreground"
      role="status"
    >
      {title}
    </div>
  );
}
