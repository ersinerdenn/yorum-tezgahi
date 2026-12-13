import { prisma } from "@/lib/prisma";
import { ogCard, OG_SIZE } from "@/lib/ogcard";

export const alt = "Yorum Tezgahı ürün yorumları";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;

export default async function Image({ params }: { params: { slug: string } }) {
  const p = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: { subcategory: true, reviews: { select: { overallRating: true } } },
  });
  if (!p) return ogCard({ title: "Satın almadan önce tezgaha yatır." });
  const count = p.reviews.length;
  const avg = count ? p.reviews.reduce((s, r) => s + r.overallRating, 0) / count : 0;
  return ogCard({
    title: `${p.brand} ${p.model}`,
    kicker: `${p.subcategory.name} · ${p.brand}`,
    rating: avg,
    count,
    sub: "Henüz yorum yok — ilk yorumu sen yaz.",
  });
}
