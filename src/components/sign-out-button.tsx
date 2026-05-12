"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/sign-in" })}
      className="border rounded px-3 py-1 text-sm"
    >
      Sign out
    </button>
  );
}
