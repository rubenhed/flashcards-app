import type { SupabaseClient } from "@supabase/supabase-js";

export async function fetchDecks(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("decks")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}
