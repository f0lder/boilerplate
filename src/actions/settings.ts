"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/session";

export async function setPassword(formData: FormData) {
  const me = await requireAuth();
  const password = formData.get("password") as string;
  if (!password || password.length < 8) {
    throw new Error("Password must be at least 8 characters");
  }
  const hashed = await bcrypt.hash(password, 12);
  await prisma.user.update({
    where: { id: me.id },
    data: { password: hashed },
  });
  revalidatePath("/settings");
}

export async function removePassword() {
  const me = await requireAuth();
  const accountCount = await prisma.account.count({
    where: { userId: me.id },
  });
  if (accountCount < 1) {
    throw new Error(
      "Link an OAuth provider before removing your password — otherwise you'd lock yourself out.",
    );
  }
  await prisma.user.update({
    where: { id: me.id },
    data: { password: null },
  });
  revalidatePath("/settings");
}

export async function unlinkAccount(formData: FormData) {
  const me = await requireAuth();
  const provider = formData.get("provider") as string;
  const providerAccountId = formData.get("providerAccountId") as string;
  if (!provider || !providerAccountId) {
    throw new Error("Missing provider info");
  }

  const user = await prisma.user.findUnique({
    where: { id: me.id },
    select: {
      password: true,
      _count: { select: { accounts: true } },
    },
  });
  if (!user) throw new Error("User not found");

  const remainingMethods =
    (user.password ? 1 : 0) + (user._count.accounts - 1);
  if (remainingMethods < 1) {
    throw new Error(
      "Cannot unlink your only sign-in method. Set a password or link another provider first.",
    );
  }

  // Ensure the account actually belongs to the current user
  const account = await prisma.account.findUnique({
    where: { provider_providerAccountId: { provider, providerAccountId } },
    select: { userId: true },
  });
  if (!account || account.userId !== me.id) {
    throw new Error("Not your account to unlink");
  }

  await prisma.account.delete({
    where: { provider_providerAccountId: { provider, providerAccountId } },
  });
  revalidatePath("/settings");
}
