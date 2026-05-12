"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export function SignInForm({
  initialError,
  callbackUrl,
}: {
  initialError: string | null;
  callbackUrl: string;
}) {
  const [error, setError] = useState<string | null>(initialError);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      email: fd.get("email"),
      password: fd.get("password"),
      redirect: false,
    });
    if (res?.error) setError("Invalid email or password.");
    else window.location.href = callbackUrl;
  }

  return (
    <main className="mx-auto max-w-sm p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Sign in</h1>

      {error && (
        <div
          role="alert"
          className="rounded border border-red-200 bg-red-50 text-red-700 text-sm p-3"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="w-full border rounded p-2"
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          required
          className="w-full border rounded p-2"
        />
        <button
          type="submit"
          className="w-full bg-black text-white rounded p-2"
        >
          Sign in
        </button>
      </form>

      <div className="space-y-2">
        <button
          type="button"
          onClick={() => signIn("github", { callbackUrl })}
          className="w-full border rounded p-2"
        >
          Sign in with GitHub
        </button>
        <button
          type="button"
          onClick={() => signIn("google", { callbackUrl })}
          className="w-full border rounded p-2"
        >
          Sign in with Google
        </button>
      </div>

      <p className="text-sm">
        No account?{" "}
        <a href="/sign-up" className="underline">
          Sign up
        </a>
      </p>
    </main>
  );
}
