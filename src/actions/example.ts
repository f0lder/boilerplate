"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/session";

export async function updateName(formData: FormData) {
  const user = await requireAuth();
  const name = formData.get("name") as string;
  if (!name?.trim()) throw new Error("Name is required");

  await prisma.user.update({
    where: { id: user.id },
    data: { name },
  });

  revalidatePath("/dashboard");
}
