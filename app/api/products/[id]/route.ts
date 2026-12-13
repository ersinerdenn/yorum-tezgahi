import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { isAdminUser } from "@/lib/admin";
import { z } from "zod";

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!isAdminUser(user)) return NextResponse.json({ error: "Yetkin yok." }, { status: 403 });

  const reviews = await prisma.review.findMany({ where: { productId: params.id } });
  for (const r of reviews) {
    await prisma.reviewMetricScore.deleteMany({ where: { reviewId: r.id } });
    await prisma.reviewHelpful.deleteMany({ where: { reviewId: r.id } });
  }
  await prisma.review.deleteMany({ where: { productId: params.id } });
  await prisma.product.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Giriş yapmalısın." }, { status: 401 });
  const parsed = z.object({ imageUrl: z.string().url().startsWith("https://") }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Geçersiz fotoğraf." }, { status: 400 });
  const product = await prisma.product.findUnique({ where: { id: params.id } });
  if (!product) return NextResponse.json({ error: "Ürün bulunamadı." }, { status: 404 });
  if (product.imageUrl && !isAdminUser(user)) return NextResponse.json({ error: "Bu ürünün zaten bir fotoğrafı var." }, { status: 403 });
  await prisma.product.update({ where: { id: params.id }, data: { imageUrl: parsed.data.imageUrl } });
  return NextResponse.json({ ok: true });
}
