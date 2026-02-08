import type { SupabaseClient } from "@supabase/supabase-js";
import { calculateNextReview, SRS_DEFAULTS, type Rating, type CardProgress } from "./srs";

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

export async function recordReview(
  supabase: SupabaseClient,
  cardId: string,
  rating: Rating,
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Fetch existing progress or use defaults
  const { data: existing } = await supabase
    .from("card_progress")
    .select("*")
    .eq("card_id", cardId)
    .eq("user_id", user.id)
    .maybeSingle();

  const currentProgress = existing
    ? {
        easeFactor: existing.ease_factor as number,
        interval: existing.interval as number,
        reviewCount: existing.review_count as number,
      }
    : SRS_DEFAULTS;

  const result = calculateNextReview(currentProgress, rating);

  const { error } = await supabase.from("card_progress").upsert(
    {
      user_id: user.id,
      card_id: cardId,
      ease_factor: result.easeFactor,
      interval: result.interval,
      next_review_at: result.nextReviewAt.toISOString(),
      last_reviewed_at: new Date().toISOString(),
      review_count: currentProgress.reviewCount + 1,
    },
    { onConflict: "user_id,card_id" },
  );

  console.log(result);

  if (error) throw error;
  return result;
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
