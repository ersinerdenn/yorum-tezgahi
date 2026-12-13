import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ProductThumb from "../../components/ProductThumb";
import RatingTag from "../../components/RatingTag";

export const revalidate = 0;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const subcategory = await prisma.subcategory.findUnique({ where: { slug: params.slug } });
  if (!subcategory) return {};
  const title = `${subcategory.name} Yorumları ve Karşılaştırmaları`;
  const description = `${subcategory.name} kategorisindeki ürünler için doğrulanmış kullanıcı yorumları, puanlar ve karşılaştırmalar.`;
  return { title, description, alternates: { canonical: `/kategori/${subcategory.slug}` }, openGraph: { title, description } };
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const subcategory = await prisma.subcategory.findUnique({ where: { slug: params.slug }, include: { products: { include: { reviews: true } } } });
  if (!subcategory) notFound();

  const products = subcategory.products.map((p) => {
    const count = p.reviews.length;
    const avg = count > 0 ? p.reviews.reduce((s, r) => s + r.overallRating, 0) / count : 0;
    return { ...p, reviewCount: count, rating: avg };
  });

  return (
    <main className="mx-auto max-w-5xl px-6 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4 pt-10 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-steelLight">Kategori</p>
          <h1 className="mt-1 text-3xl font-extrabold text-ink">{subcategory.name}</h1>
        </div>
        <Link href={`/urun-ekle?kategori=${subcategory.slug}`} className="btn-grad rounded-full px-5 py-2.5 text-sm font-bold text-white focus-ring">＋ Ürün ekle</Link>
      </div>
      <section className="py-6">
        {products.length === 0 ? (
          <div className="rounded bg-surface p-6 text-sm text-steel border border-ink">
            <p>Bu kategoride henüz ürün yok.</p>
            <Link href={`/urun-ekle?kategori=${subcategory.slug}`} className="mt-3 inline-block rounded bg-ink px-4 py-2 text-sm font-medium text-paper hover:opacity-90 transition-opacity focus-ring">İlk ürünü sen ekle</Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <Link key={p.slug} href={`/urun/${p.slug}`} className="rounded bg-surface p-5 card-shadow transition-shadow hover:bg-amberSoft focus-ring">
                <ProductThumb url={p.imageUrl} alt={`${p.brand} ${p.model}`} />
                <p className="text-xs font-medium text-steelLight">{p.brand}</p>
                <h3 className="mt-1 font-semibold text-ink">{p.model}</h3>
                <div className="mt-3 flex items-center gap-2">
                  <RatingTag score={p.rating} />
                  <span className="text-xs text-steelLight">{p.reviewCount} yorum</span>
                </div>
              </Link>
            ))}
            <Link href={`/urun-ekle?kategori=${subcategory.slug}`} className="flex min-h-[120px] flex-col items-center justify-center rounded border border-dashed border-steelLight/50 p-5 text-center text-sm text-steel transition-colors hover:bg-amberSoft focus-ring">
              <span className="text-2xl leading-none">＋</span>
              <span className="mt-2 font-semibold text-ink">Aradığın ürün yok mu?</span>
              <span className="mt-1 text-xs text-steelLight">Tezgaha sen ekle</span>
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
