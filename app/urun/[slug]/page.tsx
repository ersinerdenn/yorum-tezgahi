import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { isAdminUser } from "@/lib/admin";
import RatingTag from "../../components/RatingTag";
import ReviewForm from "./ReviewForm";
import ReviewItem from "./ReviewItem";
import ReviewFilters from "./ReviewFilters";
import AddPhoto from "./AddPhoto";
import { getLevel } from "@/lib/profile";
import ComparePicker from "../../components/ComparePicker";
import SpecCard from "../../components/SpecCard";
import { parseSpecs } from "@/lib/specs";

export const revalidate = 0;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = await prisma.product.findUnique({ where: { slug: params.slug }, include: { reviews: true, subcategory: true } });
  if (!product) return {};
  const count = product.reviews.length;
  const avg = count > 0 ? product.reviews.reduce((s, r) => s + r.overallRating, 0) / count : 0;
  const title = `${product.brand} ${product.model} Yorumları — ${avg > 0 ? avg.toFixed(1) + "/5" : "Henüz Puanlanmadı"}`;
  const description = count > 0
    ? `${product.brand} ${product.model} için ${count} doğrulanmış kullanıcı yorumu. Ortalama puan: ${avg.toFixed(1)}/5.`
    : `${product.brand} ${product.model} hakkında gerçek kullanıcı deneyimlerini oku, sen de yorum yaz.`;
  return { title, description, alternates: { canonical: `/urun/${product.slug}` }, openGraph: { title, description } };
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { sirala?: string; dogrulanmis?: string };
}) {
  const [product, user] = await Promise.all([
    prisma.product.findUnique({
      where: { slug: params.slug },
      include: { subcategory: true, reviews: { include: { user: true, metricScores: true, helpfuls: { select: { userId: true } } }, orderBy: { createdAt: "desc" } } },
    }),
    getCurrentUser(),
  ]);

  if (!product) notFound();

  const siblings = await prisma.product.findMany({
    where: { subcategoryId: product.subcategoryId, NOT: { id: product.id } },
    include: { _count: { select: { reviews: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const compareItems = siblings.map((p) => ({ slug: p.slug, label: `${p.brand} ${p.model}`, reviewCount: p._count.reviews }));

  const authorRows = await prisma.user.findMany({
    where: { id: { in: Array.from(new Set(product.reviews.map((r) => r.userId))) } },
    select: { id: true, emailHash: true, avatarEmoji: true, avatarColor: true, avatarUrl: true, reviews: { select: { _count: { select: { helpfuls: true } } } } },
  });
  const authors = Object.fromEntries(authorRows.map((a) => [a.id, {
    emoji: a.avatarEmoji, color: a.avatarColor, url: a.avatarUrl,
    level: getLevel(a.reviews.length, a.reviews.reduce((s, r) => s + r._count.helpfuls, 0), isAdminUser(a)).key,
  }]));

  const reviewCount = product.reviews.length;
  const avgRating = reviewCount > 0 ? product.reviews.reduce((s, r) => s + r.overallRating, 0) / reviewCount : 0;
  const metricSchema: { key: string; label: string }[] = JSON.parse(product.subcategory.metricSchema);

  let visibleReviews = [...product.reviews];
  if (searchParams.dogrulanmis === "1") visibleReviews = visibleReviews.filter((r) => r.verifiedPurchase);
  switch (searchParams.sirala) {
    case "eski": visibleReviews.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()); break;
    case "yuksek": visibleReviews.sort((a, b) => b.overallRating - a.overallRating); break;
    case "dusuk": visibleReviews.sort((a, b) => a.overallRating - b.overallRating); break;
    default: visibleReviews.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.brand} ${product.model}`,
    ...(product.imageUrl && { image: product.imageUrl }),
    brand: { "@type": "Brand", name: product.brand },
    ...(reviewCount > 0 && {
      aggregateRating: { "@type": "AggregateRating", ratingValue: avgRating.toFixed(1), reviewCount: reviewCount },
      review: product.reviews.slice(0, 10).map((r) => ({
        "@type": "Review",
        reviewRating: { "@type": "Rating", ratingValue: r.overallRating },
        author: { "@type": "Person", name: r.user.displayName },
        reviewBody: r.body,
        name: r.title,
      })),
    }),
  };

  return (
    <main className="mx-auto max-w-3xl px-6 pb-24">
      {reviewCount > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}

      <div className="pt-10 pb-8">
        <Link href={`/kategori/${product.subcategory.slug}`} className="text-xs font-semibold uppercase tracking-wide text-steelLight hover:text-ink">← {product.subcategory.name}</Link>
        {product.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.imageUrl} alt={`${product.brand} ${product.model}`} className="mt-4 max-h-80 w-full rounded bg-surface object-contain card-shadow" />
        )}
        <p className="mt-4 text-xs font-medium text-steelLight">{product.brand}</p>
        <h1 className="mt-1 text-3xl font-extrabold text-ink sm:text-4xl">{product.model}</h1>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <RatingTag score={avgRating} size="lg" />
            <span className="text-sm text-steel">{reviewCount} yorum</span>
          </div>
          <ComparePicker items={compareItems} current={[product.slug]} />
        </div>
        {user && (!product.imageUrl || isAdminUser(user)) && <AddPhoto productId={product.id} />}
        <SpecCard specs={parseSpecs(product.specs)} />
      </div>

      <section className="border-t border-line py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-ink">Yorumlar</h2>
          {user ? <ReviewForm productSlug={product.slug} metricSchema={metricSchema} /> : (
            <Link href="/giris" className="rounded bg-ink px-4 py-2 text-sm font-medium text-paper hover:opacity-90 transition-opacity focus-ring">Yorum yazmak için giriş yap</Link>
          )}
        </div>

        {reviewCount === 0 ? (
          <p className="mt-6 rounded bg-surface p-6 text-sm text-steel border border-ink">Bu ürün için henüz yorum yapılmadı. İlk yorumu sen yazabilirsin.</p>
        ) : (
          <>
            <div className="mt-5"><Suspense fallback={null}><ReviewFilters /></Suspense></div>
            {visibleReviews.length === 0 ? (
              <p className="mt-6 rounded bg-surface p-6 text-sm text-steel border border-ink">Bu filtreye uyan bir yorum yok.</p>
            ) : (
              <div className="mt-6 space-y-4">
                {visibleReviews.map((r) => (
                  <ReviewItem key={r.id} review={{ ...r, createdAt: r.createdAt.toISOString(), helpfulCount: r.helpfuls.length, userId: r.userId, author: authors[r.userId], userVoted: user ? r.helpfuls.some((h) => h.userId === user.id) : false }} metricSchema={metricSchema} isOwner={user?.id === r.userId} loggedIn={Boolean(user)} />
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
