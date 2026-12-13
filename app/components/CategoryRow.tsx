"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Item = { slug: string; name: string; count: number };

export default function CategoryRow({ name, items }: { name: string; items: Item[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [scrollable, setScrollable] = useState(true);

  const update = () => {
    const el = ref.current;
    if (!el) return;
    setAtStart(el.scrollLeft < 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
    setScrollable(el.scrollWidth > el.clientWidth + 4);
  };

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const scrollBy = (dir: number) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const btn =
    "h-[30px] w-[30px] rounded border border-ink bg-surface text-ink hover:bg-amberSoft disabled:opacity-30 disabled:hover:bg-surface focus-ring";

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-steelLight">{name}</p>
        {scrollable && (
          <div className="flex gap-1.5">
            <button type="button" aria-label="Sola kaydır" disabled={atStart} onClick={() => scrollBy(-1)} className={btn}>←</button>
            <button type="button" aria-label="Sağa kaydır" disabled={atEnd} onClick={() => scrollBy(1)} className={btn}>→</button>
          </div>
        )}
      </div>
      <div className="relative">
        <div
          ref={ref}
          onScroll={update}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto p-0.5"
          style={{ scrollbarWidth: "none" }}
        >
          {items.map((c) => (
            <Link
              key={c.slug}
              href={`/kategori/${c.slug}`}
              className="min-w-[130px] flex-none basis-[calc((100%-60px)/6)] snap-start rounded border border-ink bg-surface p-4 text-center transition-shadow hover:bg-amberSoft focus-ring"
            >
              <p className="font-semibold text-ink">{c.name}</p>
              <p className="mt-0.5 text-xs text-steelLight">{c.count} ürün</p>
            </Link>
          ))}
        </div>
        <div className={`pointer-events-none absolute inset-y-0 right-0 w-9 bg-gradient-to-r from-transparent to-paper transition-opacity ${atEnd ? "opacity-0" : ""}`} />
      </div>
    </div>
  );
}
