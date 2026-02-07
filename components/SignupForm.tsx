import Link from "next/link";
import { signUp } from "@/utils/actions/authActions";
import { AuthForm } from "./AuthForm";

export function SignupForm() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center mb-8">Create Account</h1>
        <AuthForm
          action={signUp}
          submitText="Sign Up"
          pendingText="Creating account..."
        />
        <p className="mt-6 text-center text-sm text-neutral-500">
          Already have an account?{" "}
          <Link href="/login" className="text-neutral-900 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
