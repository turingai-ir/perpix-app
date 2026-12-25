import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";

interface BrandFooterProps {
  /** The form is shown; else the saved kit. */
  filling: boolean;
  /** A kit is already saved. */
  saved: boolean;
  onSave: () => void;
  onRemove: () => void;
  onEdit: () => void;
  onApply: () => void;
}

/** One main action for what the sheet shows, and a quiet one beside it. */
export function BrandFooter({
  filling,
  saved,
  onSave,
  onRemove,
  onEdit,
  onApply,
}: BrandFooterProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);

  return (
    <>
      {saved ? (
        <Button
          variant="subtle"
          shape="pill"
          onClick={filling ? onRemove : onEdit}
        >
          {key(filling ? "remove" : "edit")}
        </Button>
      ) : null}
      <Button
        variant="tinted"
        shape="pill"
        onClick={filling ? onSave : onApply}
      >
        {key(filling ? "save" : "apply")}
      </Button>
    </>
  );
}
