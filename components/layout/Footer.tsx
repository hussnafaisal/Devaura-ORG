import Link from "next/link";
import { Logo } from "./Navbar";
export default function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 px-4 py-12 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-8 md:flex-row">
        <div><Logo /><p className="mt-3 text-sm text-white/50">Learn Today. Lead Tomorrow.</p></div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/60">
          {[["Courses", "/courses"], ["Fees", "/fees"], ["About", "/about"], ["FAQ", "/faq"], ["Contact", "/contact"], ["Privacy", "/privacy"], ["Terms", "/terms"]].map(([t, h]) => <li key={t}><Link href={h} className="hover:text-champagne">{t}</Link></li>)}
        </ul>
      </div>
      <p className="mx-auto mt-8 max-w-[1600px] text-sm text-white/40">© {new Date().getFullYear()} DEVAURA CREATIVE. All rights reserved.</p>
    </footer>
  );
}
