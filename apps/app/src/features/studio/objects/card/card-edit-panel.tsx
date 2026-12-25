import { withContent, type CardObject } from "./card-model";
import { CardPanel } from "./card-panel";

interface CardEditPanelProps {
  card: CardObject;
  onClose: () => void;
  onChange: (card: CardObject) => void;
}

/** Changes a card on the canvas: its box follows its new words. */
export function CardEditPanel({ card, onClose, onChange }: CardEditPanelProps) {
  return (
    <CardPanel
      initial={card}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      onConfirm={(draft) => onChange(withContent(card, draft))}
    />
  );
}
