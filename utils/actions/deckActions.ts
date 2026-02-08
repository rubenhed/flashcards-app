"use server";

import { createClient } from "@/utils/supabase/server";
import { fetchDecks, fetchDeckWithCards, fetchDecksWithProgress, insertDeck, removeDeck } from "@/utils/shared/decks";
import { fetchDeckProgress } from "@/utils/shared/cards";

export async function getDecks() {
  const supabase = await createClient();
  return fetchDecks(supabase);
}

export async function getDecksWithProgress() {
  const supabase = await createClient();
  return fetchDecksWithProgress(supabase);
}

export async function createDeck(name: string, description?: string) {
  const supabase = await createClient();
  return insertDeck(supabase, name, description);
}

export async function getDeckWithCards(deckId: string) {
  const supabase = await createClient();
  return fetchDeckWithCards(supabase, deckId);
}

export async function getDeckProgress(deckId: string) {
  const supabase = await createClient();
  return fetchDeckProgress(supabase, deckId);
}

export async function deleteDeck(deckId: string) {
  const supabase = await createClient();
  return removeDeck(supabase, deckId);
}
