"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function AddPhoto({ productId }: { productId: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(""); setBusy(true);
    const fd = new FormData(); fd.append("file", file);
    const up = await fetch("/api/upload-image", { method: "POST", body: fd });
    if (!up.ok) { const d = await up.json().catch(() => ({})); setError(d.error || "Yüklenemedi."); setBusy(false); return; }
    const { url } = await up.json();
    const res = await fetch(`/api/products/${productId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ imageUrl: url }) });
    setBusy(false);
    if (!res.ok) { const d = await res.json().catch(() => ({})); setError(d.error || "Kaydedilemedi."); return; }
    router.refresh();
  }

  return (
    <div className="mt-4">
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={onPick} className="hidden" />
      <button type="button" disabled={busy} onClick={() => input.current?.click()} className="rounded bg-surface px-4 py-2 text-sm font-medium text-amber border border-ink hover:bg-amberSoft disabled:opacity-50 focus-ring">{busy ? "Yükleniyor…" : "📷 Fotoğraf ekle"}</button>
      {error && <p className="mt-2 text-sm text-rust">{error}</p>}
    </div>
  );
}
