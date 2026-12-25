import type { Spec } from "@/lib/specs";

export default function SpecCard({ specs }: { specs: Spec[] }) {
  if (specs.length === 0) return null;
  return (
    <section className="mt-6 overflow-hidden rounded border border-ink bg-surface">
      <div className="flex items-center justify-between border-b border-ink px-4 py-3">
        <h2 className="text-sm font-bold text-ink">Teknik özellikler</h2>
        <span className="text-[11px] text-steelLight">Kaynak: üretici sayfası</span>
      </div>
      <table className="w-full text-sm">
        <tbody>
          {specs.map((s) => (
            <tr key={s.k} className="border-b border-line last:border-0">
              <td className="w-[38%] px-4 py-2.5 text-steel">{s.k}</td>
              <td className="px-4 py-2.5 text-ink">{s.v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
