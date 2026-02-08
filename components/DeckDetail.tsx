"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getDeckWithCards, deleteDeck } from "@/utils/actions/deckActions";
import { saveDeckCards } from "@/utils/actions/cardActions";
import type { CardEntry } from "@/utils/shared/cards";
import { DeckHeader } from "./DeckHeader";
import { CardRow } from "./CardRow";

export type LocalCard = CardEntry & { autoFocus?: boolean };

export function DeckDetail({ deckId }: { deckId: string }) {
  const [cards, setCards] = useState<LocalCard[]>([]);
  const originalCards = useRef<CardEntry[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: deck, isLoading } = useQuery({
    queryKey: ["deck", deckId],
    queryFn: () => getDeckWithCards(deckId),
  });

  useEffect(() => {
    if (deck) {
      const fetched = deck.cards.map(
        (c: { id: string; front: string; back: string }) => ({
          id: c.id,
          front: c.front,
          back: c.back,
        }),
      );
      setCards(fetched);
      originalCards.current = fetched;
    }
  }, [deck]);

  const allFilled = cards.every((c) => c.front.trim() && c.back.trim());

  const hasChanges =
    cards.length !== originalCards.current.length ||
    cards.some((card, i) => {
      const orig = originalCards.current[i];
      if (!orig) return true;
      return (
        card.id !== orig.id ||
        card.front !== orig.front ||
        card.back !== orig.back
      );
    });

  const canSave = hasChanges && allFilled;

  function addCard() {
    setCards((prev) => [...prev, { id: "", front: "", back: "", autoFocus: true }]);
  }

  function removeCard(index: number) {
    setCards((prev) => prev.filter((_, i) => i !== index));
  }

  function updateCardLocal(
    index: number,
    field: "front" | "back",
    value: string,
  ) {
    setCards((prev) =>
      prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)),
    );
  }

  async function handleSave() {
    setError(null);
    setIsSaving(true);

    try {
      await saveDeckCards(deckId, originalCards.current, cards);
      await queryClient.invalidateQueries({ queryKey: ["deck", deckId] });
      setToast("Saved!");
      setTimeout(() => setToast(null), 3000);
    } catch {
      setError("Failed to save. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  function handleStudy() {
    if (hasChanges && !confirm("You have unsaved changes. Leave anyway?")) return;
    router.push(`/decks/${deckId}/study`);
  }

  async function handleDelete() {
    if (!confirm(`Delete "${deck?.name}"? This cannot be undone.`)) return;
    await deleteDeck(deckId);
    router.push("/dashboard");
  }

  if (isLoading) {
    return (
      <div className="min-h-screen px-6 py-24">
        <div className="max-w-4xl mx-auto">
          <div className="h-8 w-1/3 bg-neutral-200 rounded animate-pulse mb-4" />
          <div className="h-4 w-1/2 bg-neutral-100 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (!deck) {
    return (
      <div className="min-h-screen px-6 py-24">
        <div className="max-w-4xl mx-auto">
          <p className="text-neutral-500">Deck not found.</p>
          <Link
            href="/dashboard"
            className="text-neutral-900 underline mt-2 inline-block"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 py-24">
      <div className="max-w-4xl mx-auto">
        <DeckHeader
          deck={deck}
          error={error}
          onStudy={handleStudy}
          onDelete={handleDelete}
        />

        <p className="text-xs text-neutral-400 mb-3">Remember to save after adding or editing cards.</p>

        <div className="grid gap-3">
          {cards.map((card, index) => (
            <CardRow
              key={card.id || `new-${index}`}
              card={card}
              index={index}
              onUpdate={updateCardLocal}
              onRemove={removeCard}
            />
          ))}
        </div>

        <div className="flex justify-between mt-4">
          <button
            onClick={addCard}
            className="px-4 py-2 text-sm font-medium text-neutral-700 border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors"
          >
            + Add Card
          </button>
          <button
            onClick={handleSave}
            disabled={!canSave || isSaving}
            className="px-5 py-2 text-sm font-medium text-white bg-neutral-900 rounded-lg hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
