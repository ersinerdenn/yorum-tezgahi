import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Tüm Kategoriler",
  description: "Teknoloji, outdoor, parfüm, giyim ve daha fazlası: tüm kategorilerde doğrulanmış kullanıcı yorumlarını keşfet.",
  alternates: { canonical: "/kategoriler" },
};

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    include: { subcategories: { include: { _count: { select: { products: true } } } } },
  });

  return (
    <main className="mx-auto max-w-5xl px-6 pb-24">
      <div className="pt-10 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-steelLight">Keşfet</p>
        <h1 className="mt-1 text-3xl font-extrabold text-ink">Tüm Kategoriler</h1>
        <p className="mt-2 max-w-md text-sm text-steel">Aradığın kategoriyi seç, ürünleri ve gerçek kullanıcı yorumlarını incele.</p>
      </div>
      <div className="space-y-8">
        {categories.map((cat) => (
          <section key={cat.slug}>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-steel">{cat.name}</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {cat.subcategories.map((c) => (
                <Link key={c.slug} href={`/kategori/${c.slug}`} className="rounded bg-surface p-4 text-center border border-ink transition-shadow hover:bg-amberSoft focus-ring">
                  <p className="font-semibold text-ink">{c.name}</p>
                  <p className="mt-0.5 text-xs text-steelLight">{c._count.products} ürün</p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-10 text-sm text-steel">
        Aradığın kategoride ürün yok mu?{" "}
        <Link href="/urun-ekle" className="font-medium text-amber underline">Ürünü sen ekle</Link>
      </p>
    </main>
  );
}
