"use client";

import { signIn } from "next-auth/react";

export function LinkProviderButtons({
  providers,
}: {
  providers: { id: string; label: string }[];
}) {
  if (providers.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {providers.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => signIn(p.id, { callbackUrl: "/settings" })}
          className="border border-black/15 dark:border-white/15 rounded px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/10"
        >
          Link {p.label}
        </button>
      ))}
    </div>
  );
}
