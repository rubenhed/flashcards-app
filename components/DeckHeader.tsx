import Link from "next/link";

export function DeckHeader({
  deck,
  error,
  onStudy,
  onDelete,
}: {
  deck: {
    name: string;
    description?: string;
    progress: { total: number; due: number };
  };
  error: string | null;
  onStudy: () => void;
  onDelete: () => void;
}) {
  return (
    <>
      <div className="flex justify-between items-center">
        <Link
          href="/dashboard"
          className="text-sm text-neutral-500 hover:text-neutral-700 transition-colors"
        >
          &larr; Back to dashboard
        </Link>
        <button
          onClick={onDelete}
          className="text-sm text-neutral-400 hover:text-red-500 transition-colors"
        >
          Delete deck
        </button>
      </div>

      <div className="mt-4 mb-8">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">{deck.name}</h1>
          {deck.progress.due > 0 && (
            <button
              onClick={onStudy}
              className="px-5 py-2 text-sm font-medium text-white bg-amber-600 rounded-lg hover:bg-amber-700 transition-colors"
            >
              Study now
            </button>
          )}
        </div>
        {deck.description && (
          <p className="text-neutral-500 my-1">{deck.description}</p>
        )}
        <div className="flex justify-between text-sm">
          <span className="text-neutral-400">
            Total cards: {deck.progress.total}
          </span>
          {deck.progress.due > 0 && (
            <span className="text-amber-600">
              Cards due: {deck.progress.due}
            </span>
          )}
        </div>
      </div>

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
    </>
  );
}
