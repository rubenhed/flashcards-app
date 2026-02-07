export function Contact() {
  return (
    <section id="contact" className="py-24 px-6 bg-neutral-50">
      <div className="max-w-2xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Get in Touch</h2>
        <p className="text-neutral-500 mb-8">
          Have questions or feedback? We&apos;d love to hear from you.
        </p>
        <form className="space-y-4 text-left">
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-2">
              Email
            </label>
            <input
              type="email"
              id="email"
              className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white focus:outline-none focus:border-neutral-400 transition-colors"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="message" className="block text-sm font-medium mb-2">
              Message
            </label>
            <textarea
              id="message"
              rows={4}
              className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white focus:outline-none focus:border-neutral-400 transition-colors resize-none"
              placeholder="Your message..."
            />
          </div>
          <button
            type="submit"
            className="w-full px-6 py-3 bg-neutral-900 text-white rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            Send Message
          </button>
        </form>
      </div>
    </section>
  );
}
