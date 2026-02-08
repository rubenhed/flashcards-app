"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import {
  signIn as signInFn,
  signUp as signUpFn,
  signOut as signOutFn,
} from "@/utils/shared/auth";

export async function signIn(_prevState: unknown, formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const supabase = await createClient();
  const { error } = await signInFn(supabase, email, password);

  if (error) {
    return { error };
  }

  redirect("/dashboard");
}

export async function signUp(_prevState: unknown, formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const supabase = await createClient();
  const { error } = await signUpFn(supabase, email, password);

  if (error) {
    return { error };
  }

  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  await signOutFn(supabase);
  redirect("/");
}
