import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import RatingTag from "../../components/RatingTag";
import EditProfile from "./EditProfile";
import { Avatar, LevelBadge } from "../../components/Avatar";
import { isAdminUser } from "@/lib/admin";
import { getLevel } from "@/lib/profile";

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
  if (!profile || profile.deletedAt) notFound();

  const isMe = me?.id === profile.id;
  const reviewCount = profile.reviews.length;
  const helpfulTotal = profile.reviews.reduce((s, r) => s + r.helpfuls.length, 0);
  const verifiedCount = profile.reviews.filter((r) => r.verifiedPurchase).length;
  const founder = isAdminUser(profile);
  const level = getLevel(reviewCount, helpfulTotal, founder);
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
        <div className="mt-3 flex items-center gap-4">
          <Avatar url={profile.avatarUrl} emoji={profile.avatarEmoji} color={profile.avatarColor} name={profile.displayName} level={level.key} size={72} />
          <div>
            <h1 className="text-3xl font-extrabold text-ink">{profile.displayName}<LevelBadge level={level.key} /></h1>
            <p className="text-sm text-steel">{since} tarihinden beri üye</p>
          </div>
        </div>
        {profile.bio && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink">{profile.bio}</p>}
        {profile.instagram && (
          <a href={`https://www.instagram.com/${profile.instagram}/`} target="_blank" rel="noopener noreferrer nofollow" className="ig-btn mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold hover:opacity-90">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="#fff" /></svg>
            @{profile.instagram}
          </a>
        )}
        {isMe && level.next && (
          <div className="mt-5 max-w-sm">
            <p className="text-xs text-steel">{level.next.label} seviyesine {level.next.reviewsLeft} yorum veya {level.next.helpfulLeft} faydalı oy kaldı</p>
            <div className="mt-1.5 h-2 rounded-full bg-line"><div className="h-full rounded-full" style={{ width: `${level.next.pct}%`, background: "linear-gradient(90deg,#8b5cf6,#ec4899)" }} /></div>
          </div>
        )}
        {isMe && <EditProfile founder={founder} current={{ displayName: profile.displayName, avatarEmoji: profile.avatarEmoji, avatarColor: profile.avatarColor, avatarUrl: profile.avatarUrl, bio: profile.bio, instagram: profile.instagram }} />}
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
