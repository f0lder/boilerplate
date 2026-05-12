import { requireRole } from "@/lib/session";

export default async function AdminPage() {
  const user = await requireRole("admin");

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Admin</h1>
      <p>Welcome, {user.name ?? user.email}.</p>

      <section className="space-y-2">
        <h2 className="text-lg font-medium">Manage</h2>
        <ul className="list-disc pl-5 space-y-1 text-sm">
          <li>
            <a href="/admin/users" className="underline">
              Users
            </a>{" "}
            — list, change role, delete
          </li>
        </ul>
      </section>
    </main>
  );
}
