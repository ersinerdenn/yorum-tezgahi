import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import RatingTag from "../components/RatingTag";
import ComparePicker from "../components/ComparePicker";
import { parseSpecs } from "@/lib/specs";

export const revalidate = 0;
export const metadata: Metadata = { title: "Ürün Karşılaştırma", robots: { index: false, follow: true } };

type Row = { label: string; values: (number | null)[]; fmt: (v: number) => string; bar?: boolean };

export default async function ComparePage({ searchParams }: { searchParams: { urunler?: string } }) {
  const slugs = Array.from(new Set((searchParams.urunler ?? "").split(",").map((s) => s.trim()).filter(Boolean))).slice(0, 3);
  if (slugs.length === 0) redirect("/kategoriler");

  const found = await prisma.product.findMany({
    where: { slug: { in: slugs } },
    include: { subcategory: true, reviews: { include: { metricScores: true } } },
  });
  const products = slugs.map((s) => found.find((p) => p.slug === s)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  if (products.length === 0) redirect("/kategoriler");
  if (products.length === 1) redirect(`/urun/${products[0].slug}`);

  const subId = products[0].subcategoryId;
  const sameCat = products.filter((p) => p.subcategoryId === subId);
  const sub = products[0].subcategory;
  const metricSchema: { key: string; label: string }[] = JSON.parse(sub.metricSchema);

  const siblings = await prisma.product.findMany({
    where: { subcategoryId: subId },
    include: { _count: { select: { reviews: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const items = siblings.map((p) => ({ slug: p.slug, label: `${p.brand} ${p.model}`, reviewCount: p._count.reviews }));

  const stats = sameCat.map((p) => {
    const n = p.reviews.length;
    const avg = n > 0 ? p.reviews.reduce((s, r) => s + r.overallRating, 0) / n : null;
    const verified = n > 0 ? (p.reviews.filter((r) => r.verifiedPurchase).length / n) * 100 : null;
    const metrics = metricSchema.map((m) => {
      const sc = p.reviews.flatMap((r) => r.metricScores.filter((x) => x.key === m.key).map((x) => x.score));
      return sc.length > 0 ? sc.reduce((a, b) => a + b, 0) / sc.length : null;
    });
    return { p, n, avg, verified, metrics };
  });

  const rows: Row[] = [
    { label: "Genel puan", values: stats.map((s) => s.avg), fmt: (v) => v.toFixed(1) },
    { label: "Yorum sayısı", values: stats.map((s) => s.n), fmt: (v) => String(v) },
    { label: "Doğrulanmış alıcı", values: stats.map((s) => s.verified), fmt: (v) => `%${Math.round(v)}` },
    ...metricSchema.map((m, i) => ({ label: m.label, values: stats.map((s) => s.metrics[i]), fmt: (v: number) => v.toFixed(1), bar: true })),
  ];

  const specMaps = sameCat.map((p) => new Map(parseSpecs(p.specs).map((s) => [s.k, s.v] as const)));
  const specLabels: string[] = [];
  for (const m of specMaps) for (const k of Array.from(m.keys())) if (!specLabels.includes(k)) specLabels.push(k);

  const title = sameCat.map((p) => `${p.brand} ${p.model}`).join(" vs ");
  const link = (list: string[]) => `/karsilastir?urunler=${list.join(",")}`;
  const slugList = sameCat.map((p) => p.slug);
  const lowData = stats.some((s) => s.n < 3);
  const skipped = products.length - sameCat.length;

  return (
    <main className="mx-auto max-w-4xl px-6 pb-24">
      <div className="flex flex-wrap items-start justify-between gap-3 pt-10 pb-6">
        <div>
          <Link href={`/kategori/${sub.slug}`} className="text-xs font-semibold uppercase tracking-wide text-steelLight hover:text-ink">← {sub.name}</Link>
          <h1 className="mt-3 text-3xl font-extrabold text-ink">{title}</h1>
          <p className="mt-2 text-sm text-steel">Kullanıcı yorumlarına göre yan yana. Kazanan değer vurgulanır.</p>
        </div>
        {sameCat.length < 3 && <ComparePicker items={items} current={slugList} buttonLabel="+ Ürün ekle" />}
      </div>

      {skipped > 0 && <p className="mb-4 rounded border border-ink bg-surface p-3 text-sm text-steel">Farklı kategoriden {skipped} ürün karşılaştırmaya eklenmedi; yalnızca aynı kategorideki ürünler karşılaştırılır.</p>}
      {sameCat.length < 2 ? (
        <p className="rounded border border-ink bg-surface p-6 text-sm text-steel">Karşılaştırmak için aynı kategoriden en az 2 ürün gerekir.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse rounded border border-ink bg-surface text-center text-sm">
            <thead>
              <tr>
                <th className="w-[26%] border-b border-ink p-3" />
                {stats.map(({ p }) => (
                  <th key={p.slug} className="border-b border-ink p-4 align-top font-normal">
                    {p.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.imageUrl} alt={`${p.brand} ${p.model}`} className="mx-auto mb-2 h-[72px] w-[72px] rounded border border-line object-cover" />
                    )}
                    <span className="block text-xs text-steelLight">{p.brand}</span>
                    <Link href={`/urun/${p.slug}`} className="block font-semibold text-ink hover:underline">{p.model}</Link>
                    {sameCat.length > 2 && <Link href={link(slugList.filter((s) => s !== p.slug))} className="text-[11px] text-steelLight underline">kaldır</Link>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const nums = row.values.filter((v): v is number => v !== null);
                const best = nums.length > 1 ? Math.max(...nums) : null;
                const tied = best !== null && nums.filter((v) => v === best).length > 1;
                return (
                  <tr key={row.label}>
                    <td className="border-b border-line p-3.5 text-left text-xs uppercase tracking-wide text-steel">{row.label}</td>
                    {row.values.map((v, i) => {
                      const win = v !== null && best !== null && v === best && !tied;
                      return (
                        <td key={i} className={`border-b border-line p-3.5 ${win ? "bg-amberSoft font-bold text-ink" : "text-ink"}`}>
                          {v === null ? <span className="text-steelLight">—</span> : row.label === "Genel puan" ? <RatingTag score={v} size="sm" /> : row.fmt(v)}
                          {row.bar && v !== null && (
                            <div className="mx-auto mt-1.5 h-1.5 max-w-[110px] rounded bg-line"><div className={`h-full rounded ${win ? "bg-amber" : "bg-ink"}`} style={{ width: `${(v / 5) * 100}%` }} /></div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
              {specLabels.length > 0 && (
                <tr><td colSpan={sameCat.length + 1} className="border-b border-ink bg-amberSoft px-3.5 py-2 text-left text-[11px] font-bold uppercase tracking-wide text-steel">Teknik özellikler</td></tr>
              )}
              {specLabels.map((label) => (
                <tr key={label}>
                  <td className="border-b border-line p-3.5 text-left text-xs uppercase tracking-wide text-steel">{label}</td>
                  {specMaps.map((m, i) => (
                    <td key={i} className="border-b border-line p-3.5 text-ink">{m.get(label) ?? <span className="text-steelLight">—</span>}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="p-3.5" />
                {stats.map(({ p }) => (
                  <td key={p.slug} className="p-3.5"><Link href={`/urun/${p.slug}`} className="inline-block rounded bg-ink px-3.5 py-2 text-xs font-semibold text-paper hover:opacity-90">Yorumları oku</Link></td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
      {lowData && sameCat.length >= 2 && <p className="mt-4 text-xs text-steel">Bazı ürünlerde 3&apos;ten az yorum var: az yorum, güvenilirlik düşük. Sen de yorum yazarak karşılaştırmayı güçlendirebilirsin.</p>}
    </main>
  );
}
