import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

const schema = z.object({ displayName: z.string().trim().min(2, "En az 2 karakter olmalı.").max(30, "En fazla 30 karakter olabilir.") });

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Giriş yapmalısın." }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Geçersiz isim." }, { status: 400 });
  await prisma.user.update({ where: { id: user.id }, data: { displayName: parsed.data.displayName } });
  return NextResponse.json({ ok: true });
}
