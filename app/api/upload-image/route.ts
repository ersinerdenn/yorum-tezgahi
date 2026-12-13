import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { getCurrentUser } from "@/lib/session";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Giriş yapmalısın." }, { status: 401 });

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file");
  if (!file || typeof file === "string") return NextResponse.json({ error: "Dosya bulunamadı." }, { status: 400 });
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return NextResponse.json({ error: "Sadece jpg, png veya webp yüklenebilir." }, { status: 400 });
  if (file.size > 4 * 1024 * 1024) return NextResponse.json({ error: "Fotoğraf çok büyük, en fazla 4MB olmalı." }, { status: 400 });

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-60);
  const blob = await put(`products/${user.id}-${Date.now()}-${safeName}`, file, { access: "public", addRandomSuffix: true });
  return NextResponse.json({ ok: true, url: blob.url });
}
