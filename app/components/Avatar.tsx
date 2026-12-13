import { colorCss, LEVEL_LABEL, type LevelKey } from "@/lib/profile";

export function Avatar({ emoji, color, name, level, size = 64, url }: { emoji?: string | null; color?: string | null; name: string; level: LevelKey; size?: number; url?: string | null }) {
  const pad = level === "yeni" ? 0 : Math.max(3, Math.round(size / 16));
  return (
    <div className={`fr fr-${level} shrink-0`} style={{ padding: pad }}>
      <div className="grid place-items-center rounded-full font-extrabold text-white" style={{ width: size, height: size, background: url ? `center / cover no-repeat url("${url}")` : colorCss(color), fontSize: size * 0.47, border: level === "yeni" ? 0 : `${Math.max(2, Math.round(size / 22))}px solid rgb(var(--paper))` }}>
        {url ? null : emoji || name.charAt(0).toUpperCase()}
      </div>
    </div>
  );
}

export function LevelBadge({ level }: { level: LevelKey }) {
  if (level === "yeni") return null;
  return <span className={`rz rz-${level}`}>{LEVEL_LABEL[level]}</span>;
}
