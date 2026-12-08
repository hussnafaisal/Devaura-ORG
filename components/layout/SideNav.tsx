"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SideNav({ items }: { items: { href: string; label: string }[] }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible" aria-label="Dashboard">
      {items.map((i) => {
        const on = i.href === path || (i.href.length > 8 && path.startsWith(i.href));
        return <Link key={i.href} href={i.href} className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm transition ${on ? "bg-gold font-semibold text-ink" : "text-white/70 hover:bg-white/10"}`}>{i.label}</Link>;
      })}
    </nav>
  );
}
