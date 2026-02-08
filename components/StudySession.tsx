"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { submitReviews } from "@/utils/actions/cardActions";
import type { ReviewEntry } from "@/utils/shared/cards";
import {
  Rating,
  previewIntervals,
  type CardProgress,
} from "@/utils/shared/srs";

interface Card {
  id: string;
  front: string;
  back: string;
  progress: CardProgress;
}

const BUTTON_STYLES = {
  [Rating.Again]: "bg-red-600 hover:bg-red-700",
  [Rating.Hard]: "bg-orange-600 hover:bg-orange-700",
  [Rating.Good]: "bg-green-600 hover:bg-green-700",
  [Rating.Easy]: "bg-blue-600 hover:bg-blue-700",
} as const;

const BUTTON_LABELS = {
  [Rating.Again]: "Again",
  [Rating.Hard]: "Hard",
  [Rating.Good]: "Good",
  [Rating.Easy]: "Easy",
} as const;

export function StudySession({ cards }: { cards: Card[] }) {
  const router = useRouter();
  const [queue, setQueue] = useState(cards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reviews = useRef<ReviewEntry[]>([]);

  const remaining = queue.length - currentIndex;
  const card = queue[currentIndex];

  const sessionDone = !card || remaining <= 0;

  useEffect(() => {
    if (sessionDone && reviews.current.length > 0) {
      saveReviews();
    }
  }, [sessionDone]);

  async function saveReviews() {
    setIsSaving(true);
    try {
      await submitReviews(reviews.current);
    } catch {
      setError("Failed to save progress. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  if (!card || remaining <= 0) {
    const isEmpty = cards.length === 0;

    if (!isEmpty && isSaving) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
          <p className="text-lg font-semibold">Session complete!</p>
          <p className="text-neutral-500">You reviewed {cards.length} cards.</p>
          <button
            disabled
            className="mt-2 px-4 py-2 text-sm font-medium text-white bg-neutral-800 rounded-lg opacity-50 cursor-not-allowed"
          >
            Saving...
          </button>
        </div>
      );
    }

    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className={isEmpty ? "text-neutral-500" : "text-lg font-semibold"}>
          {isEmpty ? "No cards due for review!" : "Session complete!"}
        </p>
        {!isEmpty && (
          <p className="text-neutral-500">You reviewed {cards.length} cards.</p>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          onClick={() => router.back()}
          className="mt-2 px-4 py-2 text-sm font-medium text-white bg-neutral-800 rounded-lg hover:bg-neutral-900 transition-colors cursor-pointer"
        >
          Go back
        </button>
      </div>
    );
  }

  const previews = previewIntervals(card.progress);

  function handleRating(rating: Rating) {
    setFlipped(false);
    if (rating === Rating.Again) {
      const insertAt = currentIndex + 1 + Math.min(3, remaining - 1);
      setQueue((prev) => [
        ...prev.slice(0, currentIndex),
        ...prev.slice(currentIndex + 1, insertAt),
        card,
        ...prev.slice(insertAt),
      ]);
      return;
    }
    reviews.current.push({ cardId: card.id, rating, progress: card.progress });
    setCurrentIndex((i) => i + 1);
  }

  return (
    <div className="min-h-screen px-6 py-24">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => router.back()}
          className="text-sm text-neutral-500 hover:text-neutral-700 transition-colors cursor-pointer"
        >
          &larr; Go back
        </button>
      </div>

      <div
        className="flex flex-col items-center justify-center"
        style={{ minHeight: "calc(100vh - 12rem)" }}
      >
        <p className="text-sm text-neutral-400 mb-6">{remaining} remaining</p>

        <div
          onClick={() => !flipped && setFlipped(true)}
          className={`w-full max-w-2xl rounded-2xl border transition-colors ${
            flipped
              ? "border-neutral-300"
              : "border-neutral-200 cursor-pointer hover:border-neutral-300"
          }`}
        >
          <div className="p-12 text-center text-xl min-h-40 flex items-center justify-center">
            {card.front}
          </div>
          <div className="border-t border-neutral-200" />
          {flipped ? (
            <div className="p-12 text-center text-xl min-h-40 flex items-center justify-center bg-neutral-50 rounded-b-2xl">
              {card.back}
            </div>
          ) : (
            <div className="p-12 text-center text-sm text-neutral-400 min-h-40 flex items-center justify-center">
              Tap to reveal answer
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-6">
          {previews.map((preview) => (
            <button
              key={preview.rating}
              onClick={() => handleRating(preview.rating)}
              className={`flex flex-col items-center px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${BUTTON_STYLES[preview.rating]}`}
            >
              <span>{BUTTON_LABELS[preview.rating]}</span>
              <span className="text-xs opacity-75">{preview.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
