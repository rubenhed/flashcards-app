import type { SupabaseClient } from "@supabase/supabase-js";

export async function fetchDecks(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("decks")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function fetchDeckWithCards(supabase: SupabaseClient, deckId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("decks")
    .select("*, cards(id, front, back, created_at, card_progress(*))")
    .eq("id", deckId)
    .order("created_at", { referencedTable: "cards", ascending: true })
    .single();

  if (error) throw error;

  const now = new Date();
  let total = 0;
  let due = 0;

  for (const card of data.cards) {
    total++;
    const progress = card.card_progress?.find(
      (p: { user_id: string }) => p.user_id === user.id,
    );
    if (!progress || new Date(progress.next_review_at) <= now) {
      due++;
    }
  }

  return {
    ...data,
    cards: data.cards.map((c: { id: string; front: string; back: string }) => ({
      id: c.id,
      front: c.front,
      back: c.back,
    })),
    progress: { total, due },
  };
}

export async function insertDeck(
  supabase: SupabaseClient,
  name: string,
  description?: string,
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("decks")
    .insert({ user_id: user.id, name, description: description || null })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function removeDeck(supabase: SupabaseClient, deckId: string) {
  const { error } = await supabase.from("decks").delete().eq("id", deckId);
  if (error) throw error;
}

export async function fetchDecksWithProgress(supabase: SupabaseClient) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("decks")
    .select("*, cards(id, card_progress(*))")
    .order("created_at", { ascending: false });

  if (error) throw error;

  const now = new Date();

  return data.map((deck) => {
    let total = 0;
    let due = 0;

    for (const card of deck.cards) {
      total++;
      const progress = card.card_progress?.find(
        (p: { user_id: string }) => p.user_id === user.id,
      );
      if (!progress || new Date(progress.next_review_at) <= now) {
        due++;
      }
    }

    return {
      id: deck.id,
      user_id: deck.user_id,
      name: deck.name,
      description: deck.description,
      created_at: deck.created_at,
      updated_at: deck.updated_at,
      progress: { total, due },
    };
  });
}
