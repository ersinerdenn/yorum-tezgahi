"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export type PickItem = { slug: string; label: string; reviewCount: number };

export default function ComparePicker({ items, current, buttonLabel = "⇄ Karşılaştır" }: { items: PickItem[]; current: string[]; buttonLabel?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const list = items.filter((i) => !current.includes(i.slug) && i.label.toLocaleLowerCase("tr").includes(q.toLocaleLowerCase("tr"))).slice(0, 8);

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(!open)} className="rounded border border-ink bg-surface px-3.5 py-2 text-sm font-semibold text-ink hover:bg-amberSoft focus-ring">
        {buttonLabel}
      </button>
      {open && (
        <div className="absolute right-0 z-10 mt-2 w-72 rounded border border-ink bg-surface p-3">
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ürün ara…" className="w-full rounded border border-line bg-transparent px-3 py-2 text-sm outline-none" />
          <div className="mt-2 max-h-64 overflow-auto">
            {items.length === 0 ? (
              <p className="p-2 text-xs text-steel">Bu kategoride karşılaştırılacak başka ürün yok.</p>
            ) : list.length === 0 ? (
              <p className="p-2 text-xs text-steel">Eşleşen ürün yok.</p>
            ) : (
              list.map((i) => (
                <button key={i.slug} type="button" onClick={() => router.push(`/karsilastir?urunler=${[...current, i.slug].join(",")}`)} className="flex w-full items-center justify-between border-b border-line px-1 py-2.5 text-left text-sm last:border-0 hover:bg-amberSoft">
                  <span className="text-ink">{i.label}</span>
                  <span className="text-xs text-steelLight">{i.reviewCount} yorum</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
