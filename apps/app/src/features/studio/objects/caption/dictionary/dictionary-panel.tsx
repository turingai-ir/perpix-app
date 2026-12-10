import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { ResponsivePanel } from "../../../components/responsive-panel";
import { BulkImport } from "./bulk-import";
import { TermForm } from "./term-form";
import { TermList } from "./term-list";
import { useDictionary } from "./use-dictionary";

interface DictionaryPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * The user's own terms. It opens on the one thing to do (teach one term, with an example), shows what is already
 * taught under it, and keeps the rarely needed bulk import folded away. Every term is used for each new subtitle.
 */
export function DictionaryPanel({ open, onOpenChange }: DictionaryPanelProps) {
  const { t } = useAppTranslate();
  const dictionary = useDictionary(open);

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      detent="tall"
      title={t("features.studio.caption.dictionary.title")}
      description={t("features.studio.caption.dictionary.hint")}
      closeLabel={t("features.studio.close")}
      footer={
        <Button variant="tinted" onClick={() => onOpenChange(false)}>
          {t("features.studio.caption.done")}
        </Button>
      }
    >
      <div className="flex flex-col gap-section">
        <TermForm />
        <TermList
          terms={dictionary.data?.terms ?? []}
          limit={dictionary.data?.limit ?? 0}
        />
        <BulkImport />
      </div>
    </ResponsivePanel>
  );
}
