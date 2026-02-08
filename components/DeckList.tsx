"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getDecksWithProgress, deleteDeck } from "@/utils/actions/deckActions";
import { CreateDeckModal } from "./CreateDeckModal";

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
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const {
    data: decks,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["decks"],
    queryFn: () => getDecksWithProgress(),
  });

  if (isLoading) {
    return <DeckListSkeleton />;
  }

  return (
    <>
      <button
        onClick={() => setShowCreate(true)}
        className="mb-6 px-4 py-2 text-sm font-medium text-white bg-neutral-900 rounded-lg hover:bg-neutral-800 transition-colors"
      >
        + New Deck
      </button>

      {showCreate && <CreateDeckModal onClose={() => setShowCreate(false)} />}

      {!decks || decks.length === 0 ? (
        <p className="text-neutral-500">No decks yet. Create your first one!</p>
      ) : (
        <div className="grid gap-4">
          {decks.map((deck) => (
            <Link
              key={deck.id}
              href={`/decks/${deck.id}`}
              className="flex flex-col gap-4 p-6 rounded-xl border border-neutral-200 hover:border-neutral-300 transition-colors"
            >
              <div className="flex justify-between">
                <h2 className="font-semibold">{deck.name}</h2>
                <button
                  onClick={async (e) => {
                    e.preventDefault();
                    if (
                      !confirm(`Delete "${deck.name}"? This cannot be undone.`)
                    )
                      return;
                    await deleteDeck(deck.id);
                    refetch();
                  }}
                  className="text-neutral-400 hover:text-red-500 transition-colors text-2xl leading-none"
                  title="Delete deck"
                >
                  &times;
                </button>
              </div>
              <div className="flex justify-between">
                {deck.description && (
                  <p className="text-neutral-500 text-sm">{deck.description}</p>
                )}
                <span className="text-sm text-neutral-400">
                  Total cards: {deck.progress.total}
                </span>
              </div>
              {deck.progress.due > 0 && (
                <div className="flex justify-between">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      router.push(`/decks/${deck.id}/study`);
                    }}
                    className="px-4 py-1.5 text-sm font-medium text-white bg-amber-600 rounded-lg hover:bg-amber-700 transition-colors"
                  >
                    Study now
                  </button>
                  <span className="text-sm text-amber-600">
                    Cards due: {deck.progress.due}
                  </span>
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
