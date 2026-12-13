import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Oy vermek için giriş yapmalısın." }, { status: 401 });

  const review = await prisma.review.findUnique({ where: { id: params.id } });
  if (!review) return NextResponse.json({ error: "Yorum bulunamadı." }, { status: 404 });
  if (review.userId === user.id) return NextResponse.json({ error: "Kendi yorumuna oy veremezsin." }, { status: 400 });

  const key = { reviewId_userId: { reviewId: review.id, userId: user.id } };
  const existing = await prisma.reviewHelpful.findUnique({ where: key });
  if (existing) await prisma.reviewHelpful.delete({ where: key });
  else await prisma.reviewHelpful.create({ data: { reviewId: review.id, userId: user.id } });

  const count = await prisma.reviewHelpful.count({ where: { reviewId: review.id } });
  return NextResponse.json({ ok: true, voted: !existing, count });
}
