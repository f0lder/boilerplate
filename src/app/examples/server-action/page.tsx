import { updateName } from "@/actions/example";

export default function ServerActionPage() {
  return (
    <main className="mx-auto max-w-sm p-6 space-y-3">
      <h1 className="text-2xl font-semibold">Server action</h1>
      <p className="text-sm text-gray-600">
        Requires sign-in. Updates your name in the DB.
      </p>
      <form action={updateName} className="space-y-3">
        <input
          name="name"
          type="text"
          placeholder="New name"
          required
          className="w-full border rounded p-2"
        />
        <button
          type="submit"
          className="w-full bg-black text-white rounded p-2"
        >
          Update
        </button>
      </form>
    </main>
  );
}
