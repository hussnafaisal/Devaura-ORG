import Link from "next/link";
import Image from "next/image";
import { Menu } from "lucide-react";

export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2">
      <Image
        src="/devaura-mark.png"
        alt=""
        width={36}
        height={36}
        className="h-8 w-8 rounded-lg object-cover sm:h-9 sm:w-9"
      />
      <span className="font-display text-sm font-semibold leading-none tracking-wide sm:text-lg">DEVAURA <span className="text-gold">CREATIVE</span></span>
    </Link>
  );
}
const LINKS: [string, string][] = [["Courses", "/courses"], ["Fees", "/fees"], ["About", "/about"], ["FAQ", "/faq"], ["Contact", "/contact"], ["Verify certificate", "/verify"]];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6 sm:pt-4 lg:px-10">
      <nav className="glass relative mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-3 py-2.5 sm:px-5 sm:py-3" aria-label="Main">
        <Logo />
        <ul className="hidden gap-6 text-sm text-white/70 xl:flex">{LINKS.map(([t, h]) => <li key={t}><Link href={h} className="transition hover:text-champagne">{t}</Link></li>)}</ul>
        <div className="flex items-center gap-2">
          <Link href="/login" className="btn-ghost hidden sm:inline-flex">Log in</Link>
          <Link href="/register" className="btn-gold !px-3.5 !py-2 text-xs sm:!px-5 sm:!py-2.5 sm:text-sm">Enroll now</Link>
          <details className="xl:hidden">
            <summary className="btn-ghost cursor-pointer list-none !px-3 !py-2 [&::-webkit-details-marker]:hidden" aria-label="Menu"><Menu size={18} /></summary>
            <div className="glass-strong absolute right-0 top-full mt-2 w-56 p-3">
              {[...LINKS, ["Log in", "/login"] as [string, string]].map(([t, h]) => <Link key={t} href={h} className="block rounded-lg px-3 py-2 text-sm text-white/80 hover:bg-white/10">{t}</Link>)}
            </div>
          </details>
        </div>
      </nav>
    </header>
  );
}
