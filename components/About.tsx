export function About() {
  const features = [
    {
      title: "Spaced Repetition",
      description:
        "Our algorithm shows you cards at optimal intervals to maximize retention and minimize study time.",
    },
    {
      title: "Create & Organize",
      description:
        "Build your own decks or import existing ones. Tag and categorize cards for easy access.",
    },
    {
      title: "Study Anywhere",
      description:
        "Access your flashcards on any device. Your progress syncs automatically across platforms.",
    },
  ];

  return (
    <section id="about" className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
          Why Flashcards?
        </h2>
        <p className="text-neutral-500 text-center max-w-2xl mx-auto mb-16">
          Flashcards are one of the most effective ways to learn. Combined with
          spaced repetition, they help you remember information for the long term.
        </p>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="p-6 rounded-xl border border-neutral-200 hover:border-neutral-300 transition-colors"
            >
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-neutral-500">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
