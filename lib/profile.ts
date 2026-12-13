export const EMOJIS = ["🦊", "🐼", "🦉", "🐙", "🚀", "🎧", "📷", "🏕️", "☕", "🎮"];
export const VIP_EMOJIS = ["👑", "⚡", "🪄"];
export const COLORS: Record<string, string> = {
  mor: "linear-gradient(135deg,#8b5cf6,#ec4899)",
  deniz: "linear-gradient(135deg,#06b6d4,#8b5cf6)",
  gunbatimi: "linear-gradient(135deg,#f97316,#ec4899)",
  orman: "linear-gradient(135deg,#22c55e,#06b6d4)",
  altin: "linear-gradient(135deg,#eab308,#f97316)",
};
export const VIP_COLORS: Record<string, string> = {
  kurucu1: "linear-gradient(135deg,#fde68a,#f59e0b,#ec4899)",
  kurucu2: "conic-gradient(#fde68a,#ec4899,#8b5cf6,#fde68a)",
};
export const colorCss = (key?: string | null) => COLORS[key ?? ""] ?? VIP_COLORS[key ?? ""] ?? COLORS.mor;

export type LevelKey = "yeni" | "mudavim" | "usta" | "efsane" | "kurucu";
export const LEVEL_LABEL: Record<LevelKey, string> = { yeni: "YENİ ÜYE", mudavim: "MÜDAVİM", usta: "USTA", efsane: "EFSANE", kurucu: "★ KURUCU" };
const STEPS: { key: LevelKey; reviews: number; helpful: number }[] = [
  { key: "mudavim", reviews: 3, helpful: 5 },
  { key: "usta", reviews: 10, helpful: 25 },
  { key: "efsane", reviews: 25, helpful: 100 },
];

export function getLevel(reviews: number, helpful: number, founder: boolean) {
  if (founder) return { key: "kurucu" as LevelKey, next: null as null | { label: string; reviewsLeft: number; helpfulLeft: number; pct: number } };
  let key: LevelKey = "yeni";
  for (const st of STEPS) if (reviews >= st.reviews || helpful >= st.helpful) key = st.key;
  const nextStep = STEPS.find((st) => reviews < st.reviews && helpful < st.helpful);
  const next = nextStep
    ? {
        label: LEVEL_LABEL[nextStep.key].charAt(0) + LEVEL_LABEL[nextStep.key].slice(1).toLocaleLowerCase("tr"),
        reviewsLeft: nextStep.reviews - reviews,
        helpfulLeft: nextStep.helpful - helpful,
        pct: Math.min(99, Math.round(Math.max(reviews / nextStep.reviews, helpful / nextStep.helpful) * 100)),
      }
    : null;
  return { key, next };
}

export function normalizeInstagram(raw: string): string | null {
  let v = raw.trim();
  if (!v) return "";
  v = v.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/[/?#].*$/, "").replace(/^@/, "");
  return /^[A-Za-z0-9._]{1,30}$/.test(v) ? v : null;
}
