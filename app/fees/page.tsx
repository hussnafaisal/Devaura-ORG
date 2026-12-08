import PublicShell from "@/components/layout/PublicShell";
import { getCourses, money, months } from "@/lib/courses";
export const metadata = { title: "Fee structure", description: "Flat 40% discount on all DEVAURA CREATIVE courses." };
export default async function Page() {
  const courses = await getCourses();
  return (
    <PublicShell narrow={false} title="Fee structure" intro="A flat 40% discount applies to every course. There are no other fees or discounts.">
      <div className="glass overflow-x-auto p-6"><table className="w-full min-w-[520px] text-left text-sm"><thead className="text-white/50"><tr><th className="pb-3 font-medium">Course</th><th className="pb-3 font-medium">Duration</th><th className="pb-3 font-medium">Original fee</th><th className="pb-3 font-medium">After 40% discount</th></tr></thead><tbody>
        {courses.map((c) => <tr key={c.slug} className="border-t border-white/10"><td className="py-3">{c.title}</td><td>{months(c.duration_months)}</td><td className="text-white/45 line-through">{money(c.original_fee)}</td><td className="font-semibold text-champagne">{money(c.discounted_fee)}</td></tr>)}</tbody></table></div>
      <p className="mt-4 text-sm text-white/55">Payments can be made in full or in parts. Every payment gets a downloadable receipt, and your outstanding balance is always visible in your dashboard.</p>
    </PublicShell>
  );
}
