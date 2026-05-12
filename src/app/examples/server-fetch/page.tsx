import { prisma } from "@/lib/prisma";

export default async function ServerFetchPage() {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true },
  });

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-2">
      <h1 className="text-2xl font-semibold">Server fetch</h1>
      <ul className="list-disc pl-5">
        {users.map((u) => (
          <li key={u.id}>
            {u.name ?? u.email} — {u.role}
          </li>
        ))}
      </ul>
    </main>
  );
}
