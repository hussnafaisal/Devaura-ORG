import DashShell, { Card, Empty, Th } from "@/components/layout/DashShell";
import { createClient } from "@/lib/supabase/server";
import { money } from "@/lib/courses";
import { dt } from "@/lib/format";
export const metadata = { title: "Fees & payments" };
export default async function Page() {
  const sb = await createClient();
  const [{ data: en }, { data: bal }, { data: pays }] = await Promise.all([
    sb.from("enrollments").select("id,ref_no,level,courses(title)"),
    sb.from("enrollment_balances").select("enrollment_id,total_fee,paid,outstanding"),
    sb.from("payments").select("id,amount,method,receipt_no,paid_at,enrollments(ref_no)").order("paid_at", { ascending: false }),
  ]);
  const b = Object.fromEntries((bal ?? []).map((x: any) => [x.enrollment_id, x]));
  return (
    <DashShell title="Fees & payments" subtitle="Your fee is the discounted fee. Nothing else is added.">
      <Card title="Fee summary">{en?.length ? <table className="w-full min-w-[520px] text-left text-sm"><thead><tr><Th>Course</Th><Th>Total</Th><Th>Paid</Th><Th>Outstanding</Th><Th>Status</Th></tr></thead><tbody>
        {en.map((e: any) => <tr key={e.id} className="border-t border-white/10"><td className="py-3">{e.courses?.title} <span className="capitalize text-white/45">({e.level})</span></td><td>{money(b[e.id]?.total_fee ?? 0)}</td><td>{money(b[e.id]?.paid ?? 0)}</td><td className="text-champagne">{money(b[e.id]?.outstanding ?? 0)}</td><td>{(b[e.id]?.total_fee ?? 0) > 0 && (b[e.id]?.outstanding ?? 0) === 0 ? "Paid" : (b[e.id]?.paid ?? 0) > 0 ? "Partial" : "Unpaid"}</td></tr>)}</tbody></table> : <Empty>You have no applications yet.</Empty>}</Card>
      <Card title="Payment history">{pays?.length ? <table className="w-full min-w-[520px] text-left text-sm"><thead><tr><Th>Receipt</Th><Th>Amount</Th><Th>Method</Th><Th>Date</Th></tr></thead><tbody>
        {pays.map((p: any) => <tr key={p.id} className="border-t border-white/10"><td className="py-3 font-mono"><a href={`/api/receipt/${p.receipt_no}`} target="_blank" rel="noopener noreferrer" className="text-champagne underline">{p.receipt_no} (PDF)</a></td><td>{money(p.amount)}</td><td>{p.method}</td><td>{dt(p.paid_at)}</td></tr>)}</tbody></table> : <Empty>No payments recorded yet.</Empty>}</Card>
    </DashShell>
  );
}
