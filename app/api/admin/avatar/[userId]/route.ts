import { NextResponse } from "next/server";
import { del } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { isAdminUser } from "@/lib/admin";

export async function DELETE(_req: Request, { params }: { params: { userId: string } }) {
  const admin = await getCurrentUser();
  if (!isAdminUser(admin)) return NextResponse.json({ error: "Yetkin yok." }, { status: 403 });
  const target = await prisma.user.findUnique({ where: { id: params.userId } });
  if (!target) return NextResponse.json({ error: "Üye bulunamadı." }, { status: 404 });
  await prisma.user.update({ where: { id: target.id }, data: { avatarUrl: null } });
  if (target.avatarUrl?.includes("blob.vercel-storage.com")) { try { await del(target.avatarUrl); } catch {} }
  return NextResponse.json({ ok: true });
}
