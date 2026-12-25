export type Spec = { k: string; v: string };

/** DB'deki specs alanı [["Etiket","Değer"], ...] biçimindedir. Geçersizse boş döner. */
export function parseSpecs(raw: unknown): Spec[] {
  if (!Array.isArray(raw)) return [];
  const out: Spec[] = [];
  for (const row of raw) {
    if (Array.isArray(row) && typeof row[0] === "string" && typeof row[1] === "string" && row[0] && row[1]) out.push({ k: row[0], v: row[1] });
  }
  return out;
}
