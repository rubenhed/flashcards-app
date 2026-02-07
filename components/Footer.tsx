import Link from "next/link";

export function Footer() {
  return (
    <footer className="py-12 px-6 border-t border-neutral-200">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="text-neutral-500 text-sm">
          &copy; {new Date().getFullYear()} Flashcards. All rights reserved.
        </div>
        <div className="flex gap-6 text-sm text-neutral-500">
          <Link
            href="/privacy"
            className="hover:text-neutral-900 transition-colors"
          >
            Privacy
          </Link>
          <Link
            href="/terms"
            className="hover:text-neutral-900 transition-colors"
          >
            Terms
          </Link>
          <Link
            href="https://github.com"
            className="hover:text-neutral-900 transition-colors"
          >
            GitHub
          </Link>
        </div>
      </div>
    </footer>
  );
}
