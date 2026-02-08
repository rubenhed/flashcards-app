import Link from "next/link";
import { signIn } from "@/utils/actions/authActions";
import { AuthForm } from "./AuthForm";

export function LoginForm() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center mb-8">Sign in</h1>
        <AuthForm
          action={signIn}
          submitText="Sign In"
          pendingText="Signing in..."
        />
        <p className="mt-6 text-center text-sm text-neutral-500">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-neutral-900 hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
