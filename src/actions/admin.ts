"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

const VALID_ROLES = ["user", "admin"] as const;

export async function setUserRole(formData: FormData) {
  const admin = await requireRole("admin");
  const id = formData.get("id") as string;
  const role = formData.get("role") as string;

  if (!id) throw new Error("Missing user id");
  if (!VALID_ROLES.includes(role as (typeof VALID_ROLES)[number])) {
    throw new Error("Invalid role");
  }
  if (id === admin.id && role !== "admin") {
    throw new Error("Cannot demote yourself");
  }

  await prisma.user.update({ where: { id }, data: { role } });
  revalidatePath("/admin/users");
}

export async function deleteUser(formData: FormData) {
  const admin = await requireRole("admin");
  const id = formData.get("id") as string;

  if (!id) throw new Error("Missing user id");
  if (id === admin.id) throw new Error("Cannot delete yourself");

  await prisma.user.delete({ where: { id } });
  revalidatePath("/admin/users");
}
