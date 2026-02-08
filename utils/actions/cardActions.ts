"use server";

import { createClient } from "@/utils/supabase/server";
import { fetchDueCards, recordReview } from "@/utils/shared/cards";
import type { Rating } from "@/utils/shared/srs";

export async function getDueCards(deckId: string) {
  const supabase = await createClient();
  return fetchDueCards(supabase, deckId);
}

const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

export async function submitReview(cardId: string, rating: Rating) {
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const supabase = await createClient();
      return await recordReview(supabase, cardId, rating);
    } catch {
      if (attempt < MAX_RETRIES - 1) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY * (attempt + 1)));
      }
    }
  }
  throw new Error("Failed to save progress");
}
