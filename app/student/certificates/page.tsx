import Link from "next/link";
import DashShell, { Card, Empty } from "@/components/layout/DashShell";
import { createClient } from "@/lib/supabase/server";
import { dt } from "@/lib/format";
export const metadata = { title: "Certificates" };
export default async function Page() {
  const sb = await createClient();
  const { data } = await sb.from("certificates").select("id,certificate_no,issued_at,enrollments(level,courses(title))").order("issued_at", { ascending: false });
  return (
    <DashShell title="Certificates" subtitle="Anyone can verify your certificate with its ID.">
      <Card>{data?.length ? <ul className="space-y-4">{data.map((c: any) => <li key={c.id} className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-lg">{c.enrollments?.courses?.title} <span className="capitalize text-white/45">({c.enrollments?.level})</span></p><p className="text-sm text-white/55">Issued {dt(c.issued_at)} · <span className="font-mono text-champagne">{c.certificate_no}</span></p></div>
        <div className="flex gap-2"><a href={`/api/certificate/${c.certificate_no}`} target="_blank" rel="noopener noreferrer" className="btn-gold">Download PDF</a><Link href={`/verify?id=${c.certificate_no}`} className="btn-ghost">Verify page</Link></div></li>)}</ul> : <Empty>No certificate yet. It is issued after your course is completed and approved.</Empty>}</Card>
    </DashShell>
  );
}
