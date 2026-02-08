"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getDecksWithProgress } from "@/utils/actions/deckActions";

function DeckListSkeleton() {
  return (
    <div className="grid gap-4">
      {[...Array(3)].map((_, i) => (
        <div
          key={i}
          className="p-6 rounded-xl border border-neutral-200 animate-pulse"
        >
          <div className="h-5 w-1/3 bg-neutral-200 rounded mb-2" />
          <div className="h-4 w-2/3 bg-neutral-100 rounded" />
        </div>
      ))}
    </div>
  );
}

export function DeckList() {
  const { data: decks, isLoading } = useQuery({
    queryKey: ["decks"],
    queryFn: () => getDecksWithProgress(),
  });

  if (isLoading) {
    return <DeckListSkeleton />;
  }

  if (!decks || decks.length === 0) {
    return <p className="text-neutral-500">No decks yet. Create your first one!</p>;
  }

  return (
    <div className="grid gap-4">
      {decks.map((deck) => (
        <div
          key={deck.id}
          className="p-6 rounded-xl border border-neutral-200 hover:border-neutral-300 transition-colors"
        >
          <Link href={`/decks/${deck.id}`}>
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-semibold">{deck.name}</h2>
              <div className="flex gap-3 text-sm">
                {deck.progress.due > 0 && (
                  <span className="text-amber-600">{deck.progress.due} due</span>
                )}
                <span className="text-neutral-400">{deck.progress.total} cards</span>
              </div>
            </div>
            {deck.description && (
              <p className="text-neutral-500 text-sm">{deck.description}</p>
            )}
          </Link>
          {deck.progress.due > 0 && (
            <Link
              href={`/decks/${deck.id}/study`}
              className="mt-3 inline-block px-4 py-1.5 text-sm font-medium text-white bg-amber-600 rounded-lg hover:bg-amber-700 transition-colors"
            >
              Study now
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
