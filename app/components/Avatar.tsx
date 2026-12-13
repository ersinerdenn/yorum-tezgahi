import { colorCss, LEVEL_LABEL, type LevelKey } from "@/lib/profile";

export function Avatar({ emoji, color, name, level, size = 64 }: { emoji?: string | null; color?: string | null; name: string; level: LevelKey; size?: number }) {
  const pad = level === "yeni" ? 0 : Math.max(3, Math.round(size / 16));
  return (
    <div className={`fr fr-${level} shrink-0`} style={{ padding: pad }}>
      <div className="grid place-items-center rounded-full font-extrabold text-white" style={{ width: size, height: size, background: colorCss(color), fontSize: size * 0.47, border: level === "yeni" ? 0 : `${Math.max(2, Math.round(size / 22))}px solid rgb(var(--paper))` }}>
        {emoji || name.charAt(0).toUpperCase()}
      </div>
    </div>
  );
}

export function LevelBadge({ level }: { level: LevelKey }) {
  if (level === "yeni") return null;
  return <span className={`rz rz-${level}`}>{LEVEL_LABEL[level]}</span>;
}
