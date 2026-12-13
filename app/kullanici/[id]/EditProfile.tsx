"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { EMOJIS, VIP_EMOJIS, COLORS, VIP_COLORS } from "@/lib/profile";

export default function EditProfile({ current, founder }: { current: { displayName: string; avatarEmoji: string | null; avatarColor: string | null; avatarUrl: string | null; bio: string | null; instagram: string | null }; founder: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(current.displayName);
  const [emoji, setEmoji] = useState(current.avatarEmoji ?? "");
  const [color, setColor] = useState(current.avatarColor ?? "mor");
  const [bio, setBio] = useState(current.bio ?? "");
  const [ig, setIg] = useState(current.instagram ?? "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [photo, setPhoto] = useState(current.avatarUrl);
  const [photoBusy, setPhotoBusy] = useState(false);
  const maxBio = founder ? 500 : 160;
  const emojis = founder ? [...EMOJIS, ...VIP_EMOJIS] : EMOJIS;
  const colors = founder ? { ...COLORS, ...VIP_COLORS } : COLORS;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    const res = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ displayName: name, avatarEmoji: emoji || null, avatarColor: color, bio, instagram: ig }) });
    setLoading(false);
    if (!res.ok) { const d = await res.json().catch(() => ({})); setError(d.error || "Kaydedilemedi."); return; }
    setOpen(false); router.refresh();
  }

  async function uploadPhoto(file: File | undefined) {
    if (!file) return;
    setError(""); setPhotoBusy(true);
    const fd = new FormData(); fd.append("file", file);
    const res = await fetch("/api/profile/avatar", { method: "POST", body: fd });
    setPhotoBusy(false);
    const d = await res.json().catch(() => ({}));
    if (!res.ok) { setError(d.error || "Fotoğraf yüklenemedi."); return; }
    setPhoto(d.url); router.refresh();
  }
  async function removePhoto() {
    setError(""); setPhotoBusy(true);
    const res = await fetch("/api/profile/avatar", { method: "DELETE" });
    setPhotoBusy(false);
    if (!res.ok) { setError("Fotoğraf kaldırılamadı."); return; }
    setPhoto(null); router.refresh();
  }

  async function deleteAccount() {
    setLoading(true);
    const res = await fetch("/api/profile", { method: "DELETE" });
    setLoading(false);
    if (!res.ok) { setError("Hesap silinemedi, tekrar dene."); return; }
    router.push("/"); router.refresh();
  }

  if (!open) return <button onClick={() => setOpen(true)} className="mt-3 text-sm font-semibold text-amber hover:underline">✎ Profili düzenle</button>;

  const label = "mb-1.5 mt-4 block text-xs font-semibold uppercase tracking-wide text-steel";
  return (
    <div className="mt-4">
      <form onSubmit={save} className="rounded bg-surface p-5 card-shadow">
        <label className={`${label} mt-0`}>Profil fotoğrafı</label>
        <div className="flex flex-wrap items-center gap-3">
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="Profil fotoğrafın" className="h-16 w-16 rounded-full border border-line object-cover" />
          )}
          <label className="btn-grad cursor-pointer rounded-full px-4 py-2 text-sm font-bold hover:opacity-90">
            {photoBusy ? "Yükleniyor…" : "📷 Fotoğraf yükle"}
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={photoBusy} className="hidden" onChange={(e) => { uploadPhoto(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {photo && <button type="button" disabled={photoBusy} onClick={removePhoto} className="rounded-full border border-rust px-4 py-2 text-sm font-semibold text-rust hover:bg-rust/10 disabled:opacity-50">Fotoğrafı kaldır</button>}
        </div>
        <p className="mt-1.5 text-xs text-steelLight">JPG, PNG veya WebP · en fazla 2 MB · daire içine ortalanır. Fotoğraf yoksa aşağıdaki emoji avatarın görünür.</p>
        <label className={label}>Emoji avatar</label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setEmoji("")} className={`h-10 w-10 rounded border text-xs ${!emoji ? "border-amber" : "border-line"} text-steel`}>Aa</button>
          {emojis.map((em) => (<button type="button" key={em} onClick={() => setEmoji(em)} className={`h-10 w-10 rounded border text-xl ${emoji === em ? "border-amber ring-2 ring-amber/40" : "border-line"} ${VIP_EMOJIS.includes(em) ? "bg-amber/10" : ""}`}>{em}</button>))}
        </div>
        <label className={label}>Avatar rengi</label>
        <div className="flex flex-wrap gap-2">
          {Object.entries(colors).map(([k, css]) => (<button type="button" key={k} aria-label={k} onClick={() => setColor(k)} className={`h-8 w-8 rounded-full border-2 ${color === k ? "border-ink" : "border-transparent"}`} style={{ background: css }} />))}
        </div>
        <label className={label}>Görünen ad</label>
        <input required minLength={2} maxLength={30} value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded bg-paper px-3 py-2 text-sm text-ink outline-none focus-ring" />
        <label className={label}>Hakkımda <span className="normal-case text-steelLight">(isteğe bağlı)</span></label>
        <textarea rows={3} maxLength={maxBio} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full rounded bg-paper px-3 py-2 text-sm text-ink outline-none focus-ring" />
        <p className="mt-1 text-right text-xs text-steelLight">{bio.length} / {maxBio}</p>
        <label className={label}>Instagram <span className="normal-case text-steelLight">(isteğe bağlı)</span></label>
        <div className="flex overflow-hidden rounded border border-line bg-paper text-sm">
          <span className="bg-surface px-3 py-2 text-steelLight">instagram.com/</span>
          <input value={ig} onChange={(e) => setIg(e.target.value)} placeholder="kullanici_adin" maxLength={60} className="w-full bg-transparent px-3 py-2 text-ink outline-none" />
        </div>
        <p className="mt-1.5 text-xs text-steelLight">Sadece kullanıcı adını yaz. Profilinde herkese açık bir buton olarak görünür; yalnızca instagram.com adresine gider.</p>
        {error && <p className="mt-3 text-sm text-rust">{error}</p>}
        <div className="mt-5 flex items-center gap-3">
          <button type="submit" disabled={loading} className="btn-grad rounded-full px-5 py-2 text-sm font-bold hover:opacity-90 disabled:opacity-50">{loading ? "Kaydediliyor…" : "Kaydet"}</button>
          <button type="button" onClick={() => setOpen(false)} className="text-sm text-steel hover:text-ink">Vazgeç</button>
        </div>
      </form>

      <div className="mt-6 rounded border border-rust/60 bg-surface p-5">
        <p className="text-sm font-bold text-rust">Hesabı sil</p>
        <p className="mt-1.5 text-xs text-steel">Hesabın ve profilin silinir. Yorumların anonim olarak (&quot;Silinmiş üye&quot;) sitede kalır. Bu işlem geri alınamaz.</p>
        {!confirmDel ? (
          <button type="button" onClick={() => setConfirmDel(true)} className="mt-3 rounded-full border border-rust px-4 py-2 text-sm font-semibold text-rust hover:bg-rust/10">Hesabımı sil</button>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="text-sm text-ink">Emin misin?</span>
            <button type="button" disabled={loading} onClick={deleteAccount} className="rounded-full bg-rust px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Evet, hesabımı sil</button>
            <button type="button" onClick={() => setConfirmDel(false)} className="text-sm text-steel hover:text-ink">Vazgeç</button>
          </div>
        )}
      </div>
    </div>
  );
}
