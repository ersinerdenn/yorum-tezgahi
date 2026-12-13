export default function ProductThumb({ url, alt, className = "h-32" }: { url: string | null; alt: string; className?: string }) {
  if (!url) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} loading="lazy" className={`mb-3 w-full rounded-2xl bg-paper object-cover ${className}`} />;
}
