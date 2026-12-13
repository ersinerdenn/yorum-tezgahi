import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import RatingTag from "../../components/RatingTag";
import EditName from "./EditName";

export const revalidate = 0;
export const metadata: Metadata = { title: "Kullanıcı profili", robots: { index: false } };

export default async function UserPage({ params, searchParams }: { params: { id: string }; searchParams: { yeni?: string } }) {
  const [profile, me] = await Promise.all([
    prisma.user.findUnique({
      where: { id: params.id },
      include: { reviews: { include: { product: true, helpfuls: { select: { id: true } } }, orderBy: { createdAt: "desc" } } },
    }),
    getCurrentUser(),
  ]);
  if (!profile) notFound();

  const isMe = me?.id === profile.id;
  const reviewCount = profile.reviews.length;
  const helpfulTotal = profile.reviews.reduce((s, r) => s + r.helpfuls.length, 0);
  const verifiedCount = profile.reviews.filter((r) => r.verifiedPurchase).length;
  const since = profile.createdAt.toLocaleDateString("tr-TR", { month: "long", year: "numeric" });

  return (
    <main className="mx-auto max-w-3xl px-6 pb-24">
      <div className="pt-10 pb-8">
        {isMe && searchParams.yeni && (
          <div className="mb-6 rounded border border-line bg-surface p-4 text-sm text-ink">
            <p className="font-semibold">Hoş geldin! 🎉</p>
            <p className="mt-1 text-steel">Sana otomatik bir isim verdik: <strong className="text-ink">{profile.displayName}</strong>. Yorumlarında bu isim görünecek; istersen aşağıdan &quot;Adı değiştir&quot; ile istediğin gibi değiştirebilirsin.</p>
          </div>
        )}
        <p className="text-xs font-semibold uppercase tracking-wide text-steelLight">{isMe ? "Profilim" : "Kullanıcı"}</p>
        <div className="mt-2 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amberSoft text-2xl font-extrabold text-amber">{profile.displayName.charAt(0).toUpperCase()}</div>
          <div>
            <h1 className="text-3xl font-extrabold text-ink">{profile.displayName}</h1>
            <p className="text-sm text-steel">{since} tarihinden beri üye</p>
          </div>
        </div>
        {isMe && <EditName current={profile.displayName} />}
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[["Yorum", reviewCount], ["Faydalı oy", helpfulTotal], ["Doğrulanmış", verifiedCount]].map(([label, n]) => (
            <div key={label as string} className="rounded bg-surface p-4 text-center border border-ink">
              <p className="text-2xl font-extrabold text-ink">{n}</p>
              <p className="text-xs text-steelLight">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <section className="border-t border-line py-8">
        <h2 className="mb-5 text-lg font-bold text-ink">Yorumlar</h2>
        {reviewCount === 0 ? (
          <p className="rounded bg-surface p-6 text-sm text-steel border border-ink">Henüz yorum yazılmamış.{isMe && <> <Link href="/kategoriler" className="font-medium text-amber underline">Bir ürün seçip ilk yorumunu yaz.</Link></>}</p>
        ) : (
          <div className="space-y-4">
            {profile.reviews.map((r) => (
              <Link key={r.id} href={`/urun/${r.product.slug}`} className="block rounded bg-surface p-5 card-shadow transition-shadow hover:bg-amberSoft focus-ring">
                <p className="text-xs font-medium text-steelLight">{r.product.brand} {r.product.model}</p>
                <div className="mt-1 flex items-center gap-3"><RatingTag score={r.overallRating} size="sm" /><h3 className="font-semibold text-ink">{r.title}</h3></div>
                <p className="mt-2 line-clamp-3 text-sm text-ink">{r.body}</p>
                <p className="mt-3 text-xs text-steelLight">{r.createdAt.toLocaleDateString("tr-TR")}{r.verifiedPurchase ? " · ● Doğrulanmış" : ""}{r.helpfuls.length > 0 ? ` · 👍 ${r.helpfuls.length}` : ""}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
