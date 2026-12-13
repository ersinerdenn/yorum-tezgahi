import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

function Star({ s, fill }: { s: number; fill: string }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01z" fill={fill} />
    </svg>
  );
}

type Opts = { title: string; sub?: string; kicker?: string; rating?: number; count?: number };

export function ogCard({ title, sub, kicker, rating, count }: Opts) {
  const hasRating = typeof rating === "number" && rating > 0;
  const stars = hasRating ? Math.round(rating as number) : 0;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#0d0b14", color: "#ffffff" }}>
        <div style={{ position: "absolute", left: -180, top: -180, width: 600, height: 600, borderRadius: 600, background: "rgba(124,58,237,0.45)", filter: "blur(80px)" }} />
        <div style={{ position: "absolute", right: -200, bottom: -240, width: 640, height: 640, borderRadius: 640, background: "rgba(236,72,153,0.4)", filter: "blur(80px)" }} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "56px 64px" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ width: 52, height: 52, borderRadius: 16, background: "linear-gradient(135deg,#7c3aed,#ec4899,#f97316)", marginRight: 16 }} />
            <div style={{ fontSize: 34, fontWeight: 700, display: "flex" }}>yorum TEZGAHI</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {kicker ? <div style={{ fontSize: 26, color: "#c4b5fd", marginBottom: 12, display: "flex" }}>{kicker}</div> : null}
            <div style={{ fontSize: title.length > 28 ? 64 : 76, fontWeight: 700, lineHeight: 1.1, display: "flex" }}>{title}</div>
            {hasRating ? (
              <div style={{ display: "flex", alignItems: "center", marginTop: 28 }}>
                <div style={{ display: "flex", alignItems: "center", background: "linear-gradient(135deg,#7c3aed,#ec4899,#f97316)", borderRadius: 999, padding: "8px 24px", marginRight: 20 }}>
                  <Star s={32} fill="#ffffff" />
                  <div style={{ fontSize: 40, fontWeight: 700, marginLeft: 10, display: "flex" }}>{(rating as number).toFixed(1)}</div>
                </div>
                <div style={{ display: "flex", marginRight: 20 }}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} style={{ display: "flex", marginRight: 4 }}><Star s={36} fill={i <= stars ? "#fbbf24" : "#3b355a"} /></div>
                  ))}
                </div>
                <div style={{ fontSize: 28, color: "#b8b2d6", display: "flex" }}>{count} doğrulanmış yorum</div>
              </div>
            ) : sub ? (
              <div style={{ fontSize: 32, color: "#b8b2d6", marginTop: 24, display: "flex" }}>{sub}</div>
            ) : null}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#9b94b8" }}>
            <div style={{ display: "flex" }}>Satın almadan önce tezgaha yatır.</div>
            <div style={{ display: "flex", color: "#f472b6", fontWeight: 700 }}>yorumtezgahi.com</div>
          </div>
        </div>
      </div>
    ),
    OG_SIZE
  );
}
