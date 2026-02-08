"use server";

import { createClient } from "@/utils/supabase/server";
import { fetchDecks, fetchDecksWithProgress } from "@/utils/shared/decks";
import { fetchDeckProgress } from "@/utils/shared/cards";

export async function getDecks() {
  const supabase = await createClient();
  return fetchDecks(supabase);
}

export async function getDecksWithProgress() {
  const supabase = await createClient();
  return fetchDecksWithProgress(supabase);
}

export async function getDeckProgress(deckId: string) {
  const supabase = await createClient();
  return fetchDeckProgress(supabase, deckId);
}
