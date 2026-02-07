import { DeckList } from "./DeckList";

export function Dashboard() {
  return (
    <div className="min-h-screen px-6 py-24">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">Your Decks</h1>
        </div>
        <DeckList />
      </div>
    </div>
  );
}
