import type { SupabaseClient } from "@supabase/supabase-js";
import {
  calculateNextReview,
  SRS_DEFAULTS,
  type Rating,
  type CardProgress,
} from "./srs";

export async function updateCard(
  supabase: SupabaseClient,
  cardId: string,
  front: string,
  back: string,
) {
  const { data, error } = await supabase
    .from("cards")
    .update({ front, back })
    .eq("id", cardId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteCardById(supabase: SupabaseClient, cardId: string) {
  const { error } = await supabase.from("cards").delete().eq("id", cardId);
  if (error) throw error;
}

export async function insertCard(
  supabase: SupabaseClient,
  deckId: string,
  front: string,
  back: string,
) {
  const { data, error } = await supabase
    .from("cards")
    .insert({ deck_id: deckId, front, back })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export interface CardEntry {
  id: string;
  front: string;
  back: string;
}

export async function syncDeckCards(
  supabase: SupabaseClient,
  deckId: string,
  original: CardEntry[],
  current: CardEntry[],
) {
  const currentIds = new Set(current.filter((c) => c.id).map((c) => c.id));

  const toDelete = original.filter((c) => !currentIds.has(c.id));
  const toInsert = current.filter((c) => !c.id);
  const toUpdate = current.filter((c) => {
    if (!c.id) return false;
    const orig = original.find((o) => o.id === c.id);
    return orig && (orig.front !== c.front || orig.back !== c.back);
  });

  const promises: Promise<unknown>[] = [];

  for (const card of toDelete) {
    promises.push(deleteCardById(supabase, card.id));
  }
  for (const card of toInsert) {
    promises.push(
      insertCard(supabase, deckId, card.front.trim(), card.back.trim()),
    );
  }
  for (const card of toUpdate) {
    promises.push(
      updateCard(supabase, card.id, card.front.trim(), card.back.trim()),
    );
  }

  await Promise.all(promises);
}

export async function fetchDueCards(supabase: SupabaseClient, deckId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("cards")
    .select("*, card_progress(*)")
    .eq("deck_id", deckId)
    .order("created_at", { ascending: true });

  if (error) throw error;

  const now = new Date();

  type RawCard = (typeof data)[number];

  function getUserProgress(card: RawCard) {
    return card.card_progress?.find(
      (p: { user_id: string }) => p.user_id === user!.id,
    );
  }

  // Filter to cards that are due or new (no progress row)
  const dueCards = data.filter((card) => {
    const progress = getUserProgress(card);
    if (!progress) return true;
    return new Date(progress.next_review_at) <= now;
  });

  // Sort: most overdue first, new cards last
  dueCards.sort((a, b) => {
    const aProgress = getUserProgress(a);
    const bProgress = getUserProgress(b);

    if (!aProgress && bProgress) return 1;
    if (aProgress && !bProgress) return -1;
    if (!aProgress && !bProgress) return 0;

    return (
      new Date(aProgress.next_review_at).getTime() -
      new Date(bProgress.next_review_at).getTime()
    );
  });

  // Flatten: return card fields + progress for the client
  return dueCards.map((card) => {
    const raw = getUserProgress(card);
    const progress: CardProgress = raw
      ? {
          easeFactor: raw.ease_factor as number,
          interval: raw.interval as number,
          reviewCount: raw.review_count as number,
        }
      : SRS_DEFAULTS;

    return {
      id: card.id as string,
      front: card.front as string,
      back: card.back as string,
      progress,
    };
  });
}

export interface ReviewEntry {
  cardId: string;
  rating: Rating;
  progress: CardProgress;
}

export async function batchRecordReviews(
  supabase: SupabaseClient,
  reviews: ReviewEntry[],
) {
  if (reviews.length === 0) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const now = new Date().toISOString();

  const rows = reviews.map(({ cardId, rating, progress }) => {
    const result = calculateNextReview(progress, rating);
    return {
      user_id: user.id,
      card_id: cardId,
      ease_factor: result.easeFactor,
      interval: result.interval,
      next_review_at: result.nextReviewAt.toISOString(),
      last_reviewed_at: now,
      review_count: progress.reviewCount + 1,
    };
  });

  const { error } = await supabase
    .from("card_progress")
    .upsert(rows, { onConflict: "user_id,card_id" });

  if (error) throw error;
}

export async function fetchDeckProgress(
  supabase: SupabaseClient,
  deckId: string,
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("cards")
    .select("id, card_progress(*)")
    .eq("deck_id", deckId);

  if (error) throw error;

  const now = new Date();
  let total = 0;
  let due = 0;
  let newCards = 0;

  for (const card of data) {
    total++;
    const progress = card.card_progress?.find(
      (p: { user_id: string }) => p.user_id === user.id,
    );
    if (!progress) {
      newCards++;
      due++;
    } else if (new Date(progress.next_review_at) <= now) {
      due++;
    }
  }

  return { total, due, new: newCards };
}
