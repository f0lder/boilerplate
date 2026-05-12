"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";

type Item = { href: string; label: string };

function buildItems(
  status: "authenticated" | "unauthenticated" | "loading",
  role: string | undefined,
): Item[] {
  const items: Item[] = [{ href: "/", label: "Home" }];

  if (status === "authenticated") {
    items.push({ href: "/dashboard", label: "Dashboard" });
    items.push({ href: "/settings", label: "Settings" });
    if (role === "admin") items.push({ href: "/admin", label: "Admin" });
  } else {
    items.push({ href: "/sign-in", label: "Sign in" });
    items.push({ href: "/sign-up", label: "Sign up" });
  }

  return items;
}

const BTN = "w-44"; // fixed button width — sidebar sizes around it

export function SiteNav() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const items = buildItems(status, session?.user?.role);
  const signedIn = status === "authenticated";

  const linkClass = (href: string) => {
    const active =
      href === "/" ? pathname === "/" : pathname.startsWith(href);
    return `${BTN} block px-3 py-2 rounded text-sm transition-colors ${
      active
        ? "bg-foreground text-background"
        : "text-foreground hover:bg-black/5 dark:hover:bg-white/10"
    }`;
  };

  const navBody = (
    <nav className="flex flex-col h-full p-3 gap-1 text-foreground">
      <div
        className={`${BTN} px-3 py-2 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400`}
      >
        Boilerplate
      </div>

      <ul className="space-y-1">
        {items.map((it) => (
          <li key={it.href}>
            <Link href={it.href} className={linkClass(it.href)}>
              {it.label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-auto space-y-2">
        {signedIn && session?.user && (
          <div
            className={`${BTN} px-3 py-2 text-xs text-gray-600 dark:text-gray-400 border-t border-black/10 dark:border-white/10 pt-3`}
          >
            <div className="truncate text-foreground">{session.user.email}</div>
            <div>role: {session.user.role}</div>
          </div>
        )}
        {signedIn && (
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className={`${BTN} text-left px-3 py-2 rounded text-sm border border-black/15 dark:border-white/15 text-foreground hover:bg-black/5 dark:hover:bg-white/10`}
          >
            Sign out
          </button>
        )}
      </div>
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between bg-background text-foreground border-b border-black/10 dark:border-white/10 px-4 h-12">
        <Link href="/" className="font-semibold text-sm">
          Boilerplate
        </Link>
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="p-2 -mr-2 text-foreground"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M3 5h14M3 10h14M3 15h14" />
          </svg>
        </button>
      </header>

      {/* Mobile drawer + backdrop */}
      <div
        className={`md:hidden fixed inset-0 z-40 transition-opacity ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!open}
      >
        <div
          className="absolute inset-0 bg-black/50"
          onClick={() => setOpen(false)}
        />
        <aside
          className={`absolute inset-y-0 left-0 w-fit bg-background text-foreground shadow-xl transition-transform ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between px-3 h-12 border-b border-black/10 dark:border-white/10">
            <span className="font-semibold text-sm">Menu</span>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="p-2 -mr-2 text-foreground"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>
          </div>
          <div className="h-[calc(100%-3rem)]">{navBody}</div>
        </aside>
      </div>

      {/* Desktop sidebar — auto width, sized to the fixed-width buttons inside */}
      <aside className="hidden md:flex md:flex-col md:self-stretch md:border-r md:border-black/10 md:dark:border-white/10 md:bg-background md:text-foreground">
        {navBody}
      </aside>
    </>
  );
}
