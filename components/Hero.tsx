import Link from "next/link";

export function Hero() {
  return (
    <section className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-3xl text-center">
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6">
          Learn Smarter with Flashcards
        </h1>
        <p className="text-lg md:text-xl text-neutral-500 mb-8 max-w-2xl mx-auto">
          Create, organize, and study flashcards with spaced repetition.
          Retain more information in less time.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/signup"
            className="px-6 py-3 bg-neutral-900 text-white rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            Get Started
          </Link>
          <Link
            href="#about"
            className="px-6 py-3 border border-neutral-300 rounded-lg font-medium hover:bg-neutral-100 transition-colors"
          >
            Learn More
          </Link>
        </div>
      </div>
    </section>
  );
}
