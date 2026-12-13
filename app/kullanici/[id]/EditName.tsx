"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function EditName({ current }: { current: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(current);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    const res = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ displayName: name }) });
    setLoading(false);
    if (!res.ok) { const d = await res.json().catch(() => ({})); setError(d.error || "Kaydedilemedi."); return; }
    setOpen(false); router.refresh();
  }

  if (!open) return <button onClick={() => setOpen(true)} className="mt-3 text-sm font-medium text-amber hover:underline">Adı değiştir</button>;
  return (
    <form onSubmit={save} className="mt-3 flex flex-wrap items-center gap-2">
      <input required minLength={2} maxLength={30} value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl bg-paper px-3 py-2 text-sm text-ink outline-none focus-ring" />
      <button type="submit" disabled={loading} className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper hover:opacity-90 disabled:opacity-50">{loading ? "Kaydediliyor…" : "Kaydet"}</button>
      <button type="button" onClick={() => { setOpen(false); setName(current); }} className="px-2 text-sm text-steel hover:text-ink">Vazgeç</button>
      {error && <p className="w-full text-sm text-rust">{error}</p>}
    </form>
  );
}
