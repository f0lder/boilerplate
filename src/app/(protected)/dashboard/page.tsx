import { requireAuth } from "@/lib/session";

export default async function DashboardPage() {
  const user = await requireAuth();

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p>{user.name ?? user.email}</p>
      <p className="text-sm text-gray-600">Role: {user.role}</p>
    </main>
  );
}
