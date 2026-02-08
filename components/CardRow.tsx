import type { LocalCard } from "./DeckDetail";
import { CardField } from "./CardField";

export function CardRow({
  card,
  index,
  onUpdate,
  onRemove,
}: {
  card: LocalCard;
  index: number;
  onUpdate: (index: number, field: "front" | "back", value: string) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <div className="p-4 rounded-xl border border-neutral-200 flex gap-4">
      <CardField
        label="Front"
        value={card.front}
        onChange={(v) => onUpdate(index, "front", v)}
        placeholder="Question or term"
        autoFocus={card.autoFocus}
      />
      <div className="w-px bg-neutral-200" />
      <CardField
        label="Back"
        value={card.back}
        onChange={(v) => onUpdate(index, "back", v)}
        placeholder="Answer or definition"
      />
      <button
        tabIndex={-1}
        onClick={() => onRemove(index)}
        className="self-start text-neutral-400 hover:text-red-500 transition-colors text-lg leading-none"
        title="Remove card"
      >
        &times;
      </button>
    </div>
  );
}
