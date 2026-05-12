import Link from "next/link";
import { auth } from "@/auth";

export default async function HomePage() {
  const session = await auth();

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-6">
      <h1 className="text-3xl font-semibold">Boilerplate</h1>
      <p className="text-sm text-gray-600">
        {session
          ? `Signed in as ${session.user.email} (role: ${session.user.role})`
          : "Not signed in"}
      </p>

      <section className="space-y-2">
        <h2 className="text-lg font-medium">Auth</h2>
        <ul className="list-disc pl-5 space-y-1 text-sm">
          <li>
            <Link href="/sign-in" className="underline">
              /sign-in
            </Link>
          </li>
          <li>
            <Link href="/sign-up" className="underline">
              /sign-up
            </Link>
          </li>
          <li>
            <Link href="/dashboard" className="underline">
              /dashboard
            </Link>{" "}
            (requires auth)
          </li>
          <li>
            <Link href="/admin" className="underline">
              /admin
            </Link>{" "}
            (requires role=admin)
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-medium">Data-fetching examples</h2>
        <ul className="list-disc pl-5 space-y-1 text-sm">
          <li>
            <Link href="/examples/client-fetch" className="underline">
              Client fetch (useEffect)
            </Link>
          </li>
          <li>
            <Link href="/examples/server-fetch" className="underline">
              Server fetch (async server component)
            </Link>
          </li>
          <li>
            <Link href="/examples/server-action" className="underline">
              Server action (form mutation)
            </Link>
          </li>
        </ul>
      </section>
    </main>
  );
}
