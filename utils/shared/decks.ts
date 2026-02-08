import type { SupabaseClient } from "@supabase/supabase-js";

export async function fetchDecks(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("decks")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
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
