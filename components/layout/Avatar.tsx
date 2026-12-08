export default function Avatar({ url, name, size = 36 }: { url?: string | null; name?: string | null; size?: number }) {
  const ini = (name ?? "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return url
    ? <img src={url} alt={name ?? "Student photo"} width={size} height={size} style={{ width: size, height: size }} className="shrink-0 rounded-full object-cover ring-1 ring-gold/40" />
    : <span style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-full bg-gold/20 text-xs font-semibold text-champagne ring-1 ring-gold/30" aria-hidden>{ini}</span>;
}
