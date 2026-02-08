import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { AvatarMenu } from "./AvatarMenu";

async function AuthButton() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    return <AvatarMenu initial={user.email?.charAt(0).toUpperCase() ?? "?"} />;
  }

  return (
    <Link
      href="/login"
      className="text-sm px-4 py-2 bg-neutral-900 text-white rounded-lg hover:opacity-90 transition-opacity"
    >
      Login
    </Link>
  );
}

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-sm border-b border-neutral-200">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-semibold">
          Flashcards
        </Link>
        <div className="flex items-center gap-6">
          <Link
            href="/#about"
            className="text-sm hover:text-neutral-500 transition-colors"
          >
            About
          </Link>
          <Link
            href="/#contact"
            className="text-sm hover:text-neutral-500 transition-colors"
          >
            Contact
          </Link>
          <Link
            href="/dashboard"
            className="text-sm hover:text-neutral-500 transition-colors"
          >
            Dashboard
          </Link>
          <Suspense
            fallback={
              <div className="w-8 h-8 rounded-full bg-neutral-100 animate-pulse" />
            }
          >
            <AuthButton />
          </Suspense>
        </div>
      </div>
    </nav>
  );
}
