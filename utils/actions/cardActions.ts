"use server";

import { createClient } from "@/utils/supabase/server";
import { batchRecordReviews, fetchDueCards, syncDeckCards, type CardEntry, type ReviewEntry } from "@/utils/shared/cards";

export async function saveDeckCards(deckId: string, original: CardEntry[], current: CardEntry[]) {
  const supabase = await createClient();
  return syncDeckCards(supabase, deckId, original, current);
}

export async function getDueCards(deckId: string) {
  const supabase = await createClient();
  return fetchDueCards(supabase, deckId);
}

export async function submitReviews(reviews: ReviewEntry[]) {
  const supabase = await createClient();
  return batchRecordReviews(supabase, reviews);
}
