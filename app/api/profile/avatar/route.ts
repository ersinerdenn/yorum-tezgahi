import { NextRequest, NextResponse } from "next/server";
import { put, del } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

async function removeOld(url: string | null) {
  if (!url || !url.includes("blob.vercel-storage.com")) return;
  try { await del(url); } catch {}
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Giriş yapmalısın." }, { status: 401 });
  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file");
  if (!file || typeof file === "string") return NextResponse.json({ error: "Dosya bulunamadı." }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return NextResponse.json({ error: "Sadece jpg, png veya webp yüklenebilir." }, { status: 400 });
  if (file.size > 2 * 1024 * 1024) return NextResponse.json({ error: "Fotoğraf çok büyük, en fazla 2 MB olmalı." }, { status: 400 });

  const blob = await put(`avatars/${user.id}.${ext}`, file, { access: "public", addRandomSuffix: true });
  await prisma.user.update({ where: { id: user.id }, data: { avatarUrl: blob.url } });
  await removeOld(user.avatarUrl);
  return NextResponse.json({ ok: true, url: blob.url });
}

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Giriş yapmalısın." }, { status: 401 });
  await prisma.user.update({ where: { id: user.id }, data: { avatarUrl: null } });
  await removeOld(user.avatarUrl);
  return NextResponse.json({ ok: true });
}
