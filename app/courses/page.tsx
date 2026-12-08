import Link from "next/link";
import PublicShell from "@/components/layout/PublicShell";
import { getCourses, money, months } from "@/lib/courses";
export const metadata = { title: "Courses", description: "Web design, frontend, full-stack, UI/UX and AI skills courses with live online classes." };
export default async function Page() {
  const courses = await getCourses();
  return (
    <PublicShell narrow={false} title="All courses" intro="Every course has Basic, Intermediate and Advanced levels and is taught in live online classes.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <Link key={c.slug} href={`/courses/${c.slug}`} className="glass block p-6 transition hover:border-gold/50">
            <h2 className="font-display text-xl">{c.title}</h2><p className="mt-1 text-sm text-white/55">{c.technologies.join(", ")}</p>
            <p className="mt-4 text-2xl font-semibold text-champagne">{money(c.discounted_fee)} <span className="text-sm font-normal text-white/40 line-through">{money(c.original_fee)}</span></p>
            <p className="text-xs text-white/50">{months(c.duration_months)}</p>
          </Link>))}
      </div>
    </PublicShell>
  );
}
