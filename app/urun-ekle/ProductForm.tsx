"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type SubcategoryOption = { slug: string; name: string; categoryName: string };

export default function ProductForm({ subcategories }: { subcategories: SubcategoryOption[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselected = searchParams.get("kategori") || "";
  const [subcategorySlug, setSubcategorySlug] = useState(preselected);
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    let imageUrl: string | undefined;
    if (photo) {
      const fd = new FormData(); fd.append("file", photo);
      const up = await fetch("/api/upload-image", { method: "POST", body: fd });
      if (!up.ok) { const d = await up.json().catch(() => ({})); setError(d.error || "Fotoğraf yüklenemedi."); setLoading(false); return; }
      imageUrl = (await up.json()).url;
    }
    const res = await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subcategorySlug, brand, model, imageUrl }) });
    setLoading(false);
    if (!res.ok) { const data = await res.json().catch(() => ({})); setError(data.error || "Ürün eklenemedi."); return; }
    const data = await res.json();
    router.push(`/urun/${data.slug}`);
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-3xl bg-surface p-6 card-shadow">
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-steel">Kategori</label>
        <select required value={subcategorySlug} onChange={(e) => setSubcategorySlug(e.target.value)} className="mt-1 w-full rounded-xl bg-paper px-3 py-2.5 text-sm outline-none focus-ring">
          <option value="" disabled>Bir kategori seç</option>
          {subcategories.map((s) => <option key={s.slug} value={s.slug}>{s.categoryName} — {s.name}</option>)}
        </select>
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-steel">Marka</label>
        <input required value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="ör. Apple, Decathlon, Nike…" className="mt-1 w-full rounded-xl bg-paper px-3 py-2.5 text-sm outline-none focus-ring" />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-steel">Model / Ürün adı</label>
        <input required value={model} onChange={(e) => setModel(e.target.value)} placeholder="ör. iPhone 15 Pro, Air Max 90…" className="mt-1 w-full rounded-xl bg-paper px-3 py-2.5 text-sm outline-none focus-ring" />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-steel">Ürün fotoğrafı <span className="font-normal normal-case text-steelLight">(isteğe bağlı)</span></label>
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} className="mt-1 block w-full text-sm text-steel file:mr-3 file:rounded-full file:border-0 file:bg-paper file:px-4 file:py-2 file:text-sm file:font-medium file:text-ink" />
        <p className="mt-1 text-xs text-steelLight">jpg, png veya webp — en fazla 4MB.</p>
      </div>
      {error && <p className="text-sm text-rust">{error}</p>}
      <button type="submit" disabled={loading} className="w-full rounded-full bg-ink px-4 py-2.5 font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-50">{loading ? "Ekleniyor…" : "Ürünü ekle"}</button>
    </form>
  );
}
