import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://yorumtezgahi.com"),
  title: {
    default: "Yorum Tezgahı — Gerçek kullanıcılardan gerçek deneyimler",
    template: "%s | Yorum Tezgahı",
  },
  description: "Satın almadan önce tezgaha yatır: doğrulanmış kullanıcılardan ürün ve deneyim yorumları.",
  openGraph: { siteName: "Yorum Tezgahı", type: "website", locale: "tr_TR" },
  verification: { google: "Ew_BUkrSiSzy0rQsg8be1xeLxbFcuM49YzX18T-1wSU" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="dark light" />
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("yt_theme")!=="light")document.documentElement.classList.add("dark")}catch(e){}` }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "Yorum Tezgahı", url: "https://yorumtezgahi.com", inLanguage: "tr", potentialAction: { "@type": "SearchAction", target: "https://yorumtezgahi.com/ara?q={search_term_string}", "query-input": "required name=search_term_string" } }) }} />
        <Navbar />
        {children}
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
