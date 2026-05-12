import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { deleteUser, setUserRole } from "@/actions/admin";

function fmtDate(d: Date | null | undefined) {
  if (!d) return "—";
  return d.toISOString().slice(0, 10);
}

function shortId(id: string) {
  return id.length > 10 ? `${id.slice(0, 8)}…` : id;
}

function initials(name: string | null, email: string) {
  const base = name?.trim() || email;
  return base.slice(0, 2).toUpperCase();
}

export default async function AdminUsersPage() {
  const me = await requireRole("admin");

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      name: true,
      image: true,
      role: true,
      emailVerified: true,
      createdAt: true,
      updatedAt: true,
      password: true,
      accounts: {
        select: {
          provider: true,
          providerAccountId: true,
          type: true,
          scope: true,
          expires_at: true,
        },
      },
    },
  });

  return (
    <main className="mx-auto max-w-6xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Users</h1>
        <a href="/admin" className="text-sm underline">
          ← Back to admin
        </a>
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400">
        Signed in as {me.email} (you). You can&apos;t delete or demote
        yourself. OAuth tokens are intentionally not shown.
      </p>

      <div className="overflow-x-auto border border-black/10 dark:border-white/10 rounded">
        <table className="w-full text-sm">
          <thead className="bg-black/5 dark:bg-white/5 text-left">
            <tr>
              <th className="p-2">User</th>
              <th className="p-2">Role</th>
              <th className="p-2">Sign-in methods</th>
              <th className="p-2">Created</th>
              <th className="p-2">Updated</th>
              <th className="p-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isSelf = u.id === me.id;
              const nextRole = u.role === "admin" ? "user" : "admin";
              const roleLabel =
                u.role === "admin" ? "Demote to user" : "Promote to admin";

              return (
                <tr
                  key={u.id}
                  className="border-t border-black/10 dark:border-white/10 align-top"
                >
                  {/* User cell — avatar, name, email, id, verified */}
                  <td className="p-2">
                    <div className="flex items-start gap-3">
                      {u.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={u.image}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-black/10 dark:bg-white/10 flex items-center justify-center text-xs font-medium shrink-0">
                          {initials(u.name, u.email)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium">
                            {u.name ?? "—"}
                          </span>
                          {isSelf && (
                            <span className="text-xs text-gray-500">
                              (you)
                            </span>
                          )}
                          {u.emailVerified ? (
                            <span
                              title={`Verified ${fmtDate(u.emailVerified)}`}
                              className="text-[10px] uppercase rounded bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300 px-1.5 py-0.5"
                            >
                              verified
                            </span>
                          ) : (
                            <span className="text-[10px] uppercase rounded bg-black/10 dark:bg-white/10 px-1.5 py-0.5">
                              unverified
                            </span>
                          )}
                        </div>
                        <div className="text-gray-600 dark:text-gray-400 truncate">
                          {u.email}
                        </div>
                        <div className="text-[11px] text-gray-400 font-mono mt-0.5">
                          id: {shortId(u.id)}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Role */}
                  <td className="p-2">
                    <span
                      className={
                        u.role === "admin"
                          ? "inline-block rounded bg-foreground text-background px-2 py-0.5 text-xs"
                          : "inline-block rounded bg-black/10 dark:bg-white/10 px-2 py-0.5 text-xs"
                      }
                    >
                      {u.role}
                    </span>
                  </td>

                  {/* Sign-in methods */}
                  <td className="p-2">
                    <div className="space-y-1">
                      {u.password && (
                        <div className="inline-block mr-1 mb-1 rounded border border-black/15 dark:border-white/15 px-2 py-0.5 text-xs">
                          password
                        </div>
                      )}
                      {u.accounts.map((a) => {
                        const expires = a.expires_at
                          ? new Date(a.expires_at * 1000)
                              .toISOString()
                              .slice(0, 10)
                          : null;
                        return (
                          <div
                            key={`${a.provider}-${a.providerAccountId}`}
                            className="rounded border border-black/15 dark:border-white/15 px-2 py-1 text-xs space-y-0.5"
                          >
                            <div className="font-medium">{a.provider}</div>
                            <div className="text-gray-500 dark:text-gray-400 font-mono break-all">
                              {a.providerAccountId}
                            </div>
                            {a.scope && (
                              <div
                                className="text-gray-500 dark:text-gray-400 truncate"
                                title={a.scope}
                              >
                                scope: {a.scope}
                              </div>
                            )}
                            {expires && (
                              <div className="text-gray-500 dark:text-gray-400">
                                token exp: {expires}
                              </div>
                            )}
                          </div>
                        );
                      })}
                      {!u.password && u.accounts.length === 0 && (
                        <span className="text-gray-400">—</span>
                      )}
                    </div>
                  </td>

                  <td className="p-2 text-gray-600 dark:text-gray-400 whitespace-nowrap">
                    {fmtDate(u.createdAt)}
                  </td>
                  <td className="p-2 text-gray-600 dark:text-gray-400 whitespace-nowrap">
                    {fmtDate(u.updatedAt)}
                  </td>

                  <td className="p-2 text-right whitespace-nowrap">
                    <div className="inline-flex gap-2">
                      <form action={setUserRole}>
                        <input type="hidden" name="id" value={u.id} />
                        <input type="hidden" name="role" value={nextRole} />
                        <button
                          type="submit"
                          disabled={isSelf}
                          className="border border-black/15 dark:border-white/15 rounded px-2 py-1 text-xs disabled:opacity-40 hover:bg-black/5 dark:hover:bg-white/10"
                        >
                          {roleLabel}
                        </button>
                      </form>
                      <form action={deleteUser}>
                        <input type="hidden" name="id" value={u.id} />
                        <button
                          type="submit"
                          disabled={isSelf}
                          className="border border-red-400/60 text-red-700 dark:text-red-400 rounded px-2 py-1 text-xs disabled:opacity-40 hover:bg-red-50 dark:hover:bg-red-950/30"
                        >
                          Delete
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}
