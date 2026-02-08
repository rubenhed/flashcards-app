import { getDueCards } from "@/utils/actions/cardActions";
import { StudySession } from "./StudySession";

export async function StudyView({ deckId }: { deckId: string }) {
  const cards = await getDueCards(deckId);
  return <StudySession cards={cards} />;
}
