"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { submitReview } from "@/utils/actions/cardActions";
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
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 5000);
  }, []);

  const remaining = queue.length - currentIndex;
  const card = queue[currentIndex];

  if (!card || remaining <= 0) {
    const isEmpty = cards.length === 0;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className={isEmpty ? "text-neutral-500" : "text-lg font-semibold"}>
          {isEmpty ? "No cards due for review!" : "Session complete!"}
        </p>
        {!isEmpty && (
          <p className="text-neutral-500">You reviewed {cards.length} cards.</p>
        )}
        <button
          onClick={() => router.push("/dashboard")}
          className="mt-2 px-4 py-2 text-sm font-medium text-white bg-neutral-800 rounded-lg hover:bg-neutral-900 transition-colors"
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  const previews = previewIntervals(card.progress);

  function handleRating(rating: Rating) {
    setFlipped(false);
    if (rating === Rating.Again) {
      // Reinsert 3 positions ahead
      const insertAt = currentIndex + 1 + Math.min(3, remaining - 1);
      setQueue((prev) => [
        ...prev.slice(0, currentIndex),
        ...prev.slice(currentIndex + 1, insertAt),
        card,
        ...prev.slice(insertAt),
      ]);
      return;
    }
    submitReview(card.id, rating).catch(() =>
      showToast("Failed to save progress"),
    );
    setCurrentIndex((i) => i + 1);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6">
      <p className="text-sm text-neutral-400 mb-6">{remaining} remaining</p>

      <div
        onClick={() => !flipped && setFlipped(true)}
        className={`w-full max-w-lg min-h-64 flex items-center justify-center p-8 rounded-2xl border text-center text-lg ${
          flipped
            ? "border-neutral-300 bg-neutral-50"
            : "border-neutral-200 cursor-pointer hover:border-neutral-300"
        } transition-colors`}
      >
        {flipped ? card.back : card.front}
      </div>

      {!flipped && (
        <p className="mt-4 text-sm text-neutral-400">Tap to reveal answer</p>
      )}

      {flipped && (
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
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-red-500 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
