"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/utils/supabase/client";
import { fetchDecks } from "@/utils/shared/decks";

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
    queryFn: () => {
      const supabase = createClient();
      return fetchDecks(supabase);
    },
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
        <Link
          key={deck.id}
          href={`/decks/${deck.id}`}
          className="p-6 rounded-xl border border-neutral-200 hover:border-neutral-300 transition-colors"
        >
          <h2 className="font-semibold mb-1">{deck.name}</h2>
          {deck.description && (
            <p className="text-neutral-500 text-sm">{deck.description}</p>
          )}
        </Link>
      ))}
    </div>
  );
}
