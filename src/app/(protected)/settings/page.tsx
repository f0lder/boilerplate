import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/session";
import {
  removePassword,
  setPassword,
  unlinkAccount,
} from "@/actions/settings";
import { LinkProviderButtons } from "./link-buttons";

const OAUTH_PROVIDERS = [
  { id: "github", label: "GitHub" },
  { id: "google", label: "Google" },
];

export default async function SettingsPage() {
  const me = await requireAuth();
  const user = await prisma.user.findUnique({
    where: { id: me.id },
    select: {
      email: true,
      name: true,
      role: true,
      password: true,
      accounts: {
        select: {
          provider: true,
          providerAccountId: true,
          scope: true,
          expires_at: true,
        },
      },
    },
  });

  if (!user) return null;

  const hasPassword = !!user.password;
  const linkedIds = new Set(user.accounts.map((a) => a.provider));
  const unlinked = OAUTH_PROVIDERS.filter((p) => !linkedIds.has(p.id));
  const methodCount = (hasPassword ? 1 : 0) + user.accounts.length;
  const canRemovePassword = hasPassword && user.accounts.length >= 1;

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-8">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <section className="space-y-2">
        <h2 className="text-lg font-medium">Profile</h2>
        <dl className="text-sm grid grid-cols-[6rem_1fr] gap-y-1">
          <dt className="text-gray-500 dark:text-gray-400">Name</dt>
          <dd>{user.name ?? "—"}</dd>
          <dt className="text-gray-500 dark:text-gray-400">Email</dt>
          <dd>{user.email}</dd>
          <dt className="text-gray-500 dark:text-gray-400">Role</dt>
          <dd>{user.role}</dd>
        </dl>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Password</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {hasPassword
            ? "Password sign-in is enabled."
            : "No password set. You can only sign in via OAuth."}
        </p>

        <form action={setPassword} className="flex flex-wrap items-center gap-2">
          <input
            name="password"
            type="password"
            minLength={8}
            required
            placeholder="New password (min 8)"
            className="border border-black/15 dark:border-white/15 rounded px-3 py-2 text-sm bg-background"
          />
          <button
            type="submit"
            className="bg-foreground text-background rounded px-3 py-2 text-sm"
          >
            {hasPassword ? "Change password" : "Set password"}
          </button>
        </form>

        {canRemovePassword && (
          <form action={removePassword}>
            <button
              type="submit"
              className="text-xs underline text-gray-600 dark:text-gray-400"
            >
              Remove password (sign in via OAuth only)
            </button>
          </form>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Linked OAuth accounts</h2>

        {user.accounts.length === 0 ? (
          <p className="text-sm text-gray-600 dark:text-gray-400">
            No OAuth providers linked yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {user.accounts.map((a) => (
              <li
                key={`${a.provider}-${a.providerAccountId}`}
                className="border border-black/10 dark:border-white/10 rounded p-3 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-medium capitalize">{a.provider}</div>
                  <div className="text-xs font-mono text-gray-500 dark:text-gray-400 break-all">
                    {a.providerAccountId}
                  </div>
                  {a.scope && (
                    <div
                      className="text-xs text-gray-500 dark:text-gray-400 truncate mt-1"
                      title={a.scope}
                    >
                      scope: {a.scope}
                    </div>
                  )}
                </div>
                <form action={unlinkAccount}>
                  <input type="hidden" name="provider" value={a.provider} />
                  <input
                    type="hidden"
                    name="providerAccountId"
                    value={a.providerAccountId}
                  />
                  <button
                    type="submit"
                    disabled={methodCount <= 1}
                    title={
                      methodCount <= 1
                        ? "Cannot unlink your only sign-in method"
                        : "Unlink this provider"
                    }
                    className="border border-red-400/60 text-red-700 dark:text-red-400 rounded px-2 py-1 text-xs disabled:opacity-40 hover:bg-red-50 dark:hover:bg-red-950/30 shrink-0"
                  >
                    Unlink
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}

        {unlinked.length > 0 && (
          <div className="pt-2">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              Add another sign-in method:
            </p>
            <LinkProviderButtons providers={unlinked} />
          </div>
        )}
      </section>

      <p className="text-xs text-gray-500 dark:text-gray-400">
        Tip: after linking or unlinking, sign out and back in if your session
        feels stale — the JWT only refreshes on sign-in.
      </p>
    </main>
  );
}
