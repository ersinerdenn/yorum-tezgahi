import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, SESSION_COOKIE } from "@/lib/session";
import { isAdminUser } from "@/lib/admin";
import { del } from "@vercel/blob";
import { EMOJIS, VIP_EMOJIS, COLORS, VIP_COLORS, normalizeInstagram } from "@/lib/profile";

const schema = z.object({
  displayName: z.string().trim().min(2, "En az 2 karakter olmalı.").max(30, "En fazla 30 karakter olabilir."),
  avatarEmoji: z.string().nullable().optional(),
  avatarColor: z.string().nullable().optional(),
  bio: z.string().optional(),
  instagram: z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Giriş yapmalısın." }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Geçersiz bilgi." }, { status: 400 });
  const { displayName, avatarEmoji, avatarColor, bio, instagram } = parsed.data;
  const founder = isAdminUser(user);

  const emojis = founder ? [...EMOJIS, ...VIP_EMOJIS] : EMOJIS;
  const colors = founder ? { ...COLORS, ...VIP_COLORS } : COLORS;
  if (avatarEmoji && !emojis.includes(avatarEmoji)) return NextResponse.json({ error: "Geçersiz avatar." }, { status: 400 });
  if (avatarColor && !(avatarColor in colors)) return NextResponse.json({ error: "Geçersiz renk." }, { status: 400 });

  const maxBio = founder ? 500 : 160;
  const cleanBio = (bio ?? "").trim();
  if (cleanBio.length > maxBio) return NextResponse.json({ error: `Hakkımda en fazla ${maxBio} karakter olabilir.` }, { status: 400 });

  const ig = normalizeInstagram(instagram ?? "");
  if (ig === null) return NextResponse.json({ error: "Geçersiz Instagram kullanıcı adı." }, { status: 400 });

  await prisma.user.update({
    where: { id: user.id },
    data: { displayName, avatarEmoji: avatarEmoji || null, avatarColor: avatarColor || null, bio: cleanBio || null, instagram: ig || null },
  });
  return NextResponse.json({ ok: true });
}

// Hesabı sil: yorumlar "Silinmiş üye" adıyla kalır, kişisel bilgiler temizlenir
export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Giriş yapmalısın." }, { status: 401 });
  await prisma.$transaction([
    prisma.reviewHelpful.deleteMany({ where: { userId: user.id } }),
    prisma.user.update({
      where: { id: user.id },
      data: { displayName: "Silinmiş üye", emailHash: `silinmis_${user.id}_${Date.now()}`, avatarEmoji: null, avatarColor: null, avatarUrl: null, bio: null, instagram: null, deletedAt: new Date() },
    }),
  ]);
  if (user.avatarUrl?.includes("blob.vercel-storage.com")) { try { await del(user.avatarUrl); } catch {} }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 0 });
  return res;
}
