"use server";

import { createClient } from "@/utils/supabase/server";
import { fetchDecks } from "@/utils/shared/decks";

export async function getDecks() {
  const supabase = await createClient();
  return fetchDecks(supabase);
}
