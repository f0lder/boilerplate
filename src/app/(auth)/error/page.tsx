type SearchParams = Promise<{ error?: string }>;

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { error } = await searchParams;

  return (
    <main className="mx-auto max-w-sm p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Authentication error</h1>
      <p className="text-sm text-red-600">{error ?? "Unknown error"}</p>
      <a href="/sign-in" className="underline text-sm">
        Back to sign in
      </a>
    </main>
  );
}
