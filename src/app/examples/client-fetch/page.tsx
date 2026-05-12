"use client";

import { useEffect, useState } from "react";

interface User {
  id: string;
  name: string | null;
  email: string;
}

export default function ClientFetchPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/examples/server-fetch")
      .then((r) => r.json())
      .then((data: User[]) => {
        setUsers(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <p className="p-6">Loading…</p>;

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-2">
      <h1 className="text-2xl font-semibold">Client fetch</h1>
      <ul className="list-disc pl-5">
        {users.map((u) => (
          <li key={u.id}>{u.name ?? u.email}</li>
        ))}
      </ul>
    </main>
  );
}
