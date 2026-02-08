import { StudyView } from "@/components/StudyView";

export default async function StudyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <StudyView deckId={id} />;
}
