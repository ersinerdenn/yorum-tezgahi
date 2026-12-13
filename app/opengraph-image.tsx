import { ogCard, OG_SIZE } from "@/lib/ogcard";

export const alt = "Yorum Tezgahı — Satın almadan önce tezgaha yatır.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ title: "Satın almadan önce tezgaha yatır.", sub: "Gerçek kullanıcılardan ürün ve deneyim yorumları" });
}
