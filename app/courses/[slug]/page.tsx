import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PublicShell from "@/components/layout/PublicShell";
import { createClient } from "@/lib/supabase/server";
import { money, months } from "@/lib/courses";

async function load(slug: string) {
  const sb = await createClient();
  const { data } = await sb.from("courses").select("*,course_modules(title,sort_order),batches(name,timing,start_date,is_open)").eq("slug", slug).eq("is_active", true).maybeSingle();
  return data as any;
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await load((await params).slug);
  return c ? { title: c.title, description: c.description || `${c.title} course by DEVAURA CREATIVE` } : { title: "Course" };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const c = await load((await params).slug);
  if (!c) notFound();
  const mods = [...(c.course_modules ?? [])].sort((a: any, b: any) => a.sort_order - b.sort_order);
  const open = (c.batches ?? []).filter((b: any) => b.is_open);
  return (
    <PublicShell narrow={false} title={c.title} intro={c.description}>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_.6fr]">
        <div className="space-y-6">
          <section className="glass p-6"><h2 className="font-display text-xl">Technologies</h2><p className="mt-2 flex flex-wrap gap-2">{c.technologies.map((t: string) => <span key={t} className="rounded-full bg-white/10 px-3 py-1 text-sm">{t}</span>)}</p></section>
          <section className="glass p-6"><h2 className="font-display text-xl">Learning levels</h2><p className="mt-2 text-sm text-white/65">Basic, Intermediate and Advanced. Choose your level when you register.</p></section>
          {mods.length > 0 && <section className="glass p-6"><h2 className="font-display text-xl">Curriculum</h2><ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-white/70">{mods.map((m: any) => <li key={m.title}>{m.title}</li>)}</ol></section>}
          <section className="glass p-6"><h2 className="font-display text-xl">Open batches</h2>
            {open.length ? <ul className="mt-3 space-y-2 text-sm text-white/70">{open.map((b: any) => <li key={b.name}>{b.name}{b.timing ? ` · ${b.timing}` : ""}{b.start_date ? ` · starts ${b.start_date}` : ""}</li>)}</ul> : <p className="mt-2 text-sm text-white/55">No batch is open right now. Register and we will place you in the next one.</p>}</section>
        </div>
        <aside className="glass-strong h-fit p-6">
          <p className="text-sm text-white/55">{months(c.duration_months)} · {c.discount_percent}% off</p>
          <p className="mt-2 text-3xl font-semibold text-champagne">{money(c.discounted_fee)}</p><p className="text-sm text-white/40 line-through">{money(c.original_fee)}</p>
          <Link href={`/register?course=${c.slug}`} className="btn-gold mt-5 w-full">Enroll now</Link>
        </aside>
      </div>
    </PublicShell>
  );
}
