import DashShell, { Card, Empty, Notice, Th } from "@/components/layout/DashShell";
import { Del } from "@/components/layout/ConfirmForm";
import { requireAdmin, audit } from "@/lib/auth";
import { back } from "@/lib/flash";
import { emailReceipt } from "@/lib/receipt";
import { money } from "@/lib/courses";
import { dt } from "@/lib/format";
export const metadata = { title: "Fees & payments" };
const P = "/admin/payments";

async function record(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin();
  const id = String(fd.get("enrollment")); const amount = Math.round(Number(fd.get("amount")));
  if (!(amount > 0)) back(P, "e", "Amount must be greater than zero.");
  const { data: bal } = await sb.from("enrollment_balances").select("outstanding,student_id").eq("enrollment_id", id).single();
  if (!bal) back(P, "e", "Enrollment not found.");
  if (amount > bal!.outstanding) back(P, "e", `Amount is more than the outstanding balance (${money(bal!.outstanding)}).`);
  const { data: p, error } = await sb.from("payments").insert({ enrollment_id: id, amount, method: String(fd.get("method") ?? ""), reference: String(fd.get("reference") ?? ""), recorded_by: user.id }).select("id,receipt_no").single();
  if (error) back(P, "e", error.message);
  await sb.from("notifications").insert({ user_id: bal!.student_id, title: "Payment received", body: `We received ${money(amount)}. Receipt ${p!.receipt_no} is in Fees & payments.` });
  if (amount === bal!.outstanding) await sb.from("enrollments").update({ status: "enrolled" }).eq("id", id).eq("status", "fee_pending");
  await audit(sb, user.id, "payment.record", "payments", p!.id, { amount });
  const mail = await emailReceipt(sb, p!.receipt_no);
  back(P, "m", mail.ok ? `Payment recorded. Receipt ${p!.receipt_no} was emailed to the student and is in their portal.` : `Payment recorded and visible in the student portal, but the email was not sent: ${mail.reason}`);
}
async function resend(fd: FormData) {
  "use server";
  const { sb } = await requireAdmin();
  const mail = await emailReceipt(sb, String(fd.get("id")));
  back(P, mail.ok ? "m" : "e", mail.ok ? "Receipt emailed to the student." : mail.reason);
}
async function removePayment(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin(); const id = String(fd.get("id"));
  const { error } = await sb.from("payments").delete().eq("id", id);
  if (error) back(P, "e", error.message);
  await audit(sb, user.id, "payment.delete", "payments", id);
  back(P, "m", "Payment deleted. The student's balance was recalculated.");
}
export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string; e?: string }> }) {
  const sp = await searchParams;
  const { sb } = await requireAdmin();
  const [{ data: bal }, { data: en }, { data: pays }] = await Promise.all([
    sb.from("enrollment_balances").select("enrollment_id,total_fee,paid,outstanding"),
    sb.from("enrollments").select("id,ref_no,profiles(full_name),courses(title)").in("status", ["approved", "fee_pending", "enrolled", "completed"]),
    sb.from("payments").select("id,amount,method,receipt_no,paid_at,enrollments(ref_no,profiles(full_name,email))").order("paid_at", { ascending: false }).limit(30),
  ]);
  const b = Object.fromEntries((bal ?? []).map((x: any) => [x.enrollment_id, x]));
  const due = (en ?? []).filter((e: any) => (b[e.id]?.outstanding ?? 0) > 0);
  return (
    <DashShell role="admin" title="Fees & payments" subtitle="Recording a payment emails the receipt to the student and shows it in their portal.">
      <Notice m={sp.m} e={sp.e} />
      <Card title="Record a payment">
        {due.length ? <form action={record} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label" htmlFor="enrollment">Student / course</label><select id="enrollment" name="enrollment" required className="input">{due.map((e: any) => <option key={e.id} value={e.id}>{e.ref_no} · {e.profiles?.full_name} · {e.courses?.title} · due {money(b[e.id].outstanding)}</option>)}</select></div>
          <div><label className="label" htmlFor="amount">Amount (Rs.)</label><input id="amount" name="amount" type="number" min="1" required className="input" /></div>
          <div><label className="label" htmlFor="method">Method</label><select id="method" name="method" className="input"><option>Cash</option><option>Bank transfer</option><option>JazzCash</option><option>Easypaisa</option></select></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="reference">Reference / note</label><input id="reference" name="reference" className="input" /></div>
          <button className="btn-gold sm:col-span-2">Record payment and send receipt</button>
        </form> : <Empty>No student has an outstanding balance. Approve an application first (Overview or Batches page).</Empty>}
      </Card>
      <Card title="Payment history">
        {pays?.length ? <table className="w-full min-w-[760px] text-left text-sm"><thead><tr><Th>Receipt</Th><Th>Student</Th><Th>Amount</Th><Th>Method</Th><Th>Date</Th><Th>Email</Th><Th>Delete</Th></tr></thead><tbody>
          {pays.map((p: any) => <tr key={p.id} className="border-t border-white/10"><td className="py-3 font-mono"><a href={`/api/receipt/${p.receipt_no}`} target="_blank" rel="noopener noreferrer" className="text-champagne underline">{p.receipt_no}</a></td>
            <td>{p.enrollments?.profiles?.full_name}<br /><span className="text-xs text-white/40">{p.enrollments?.profiles?.email}</span></td><td>{money(p.amount)}</td><td>{p.method}</td><td>{dt(p.paid_at)}</td>
            <td><Del action={resend} id={p.receipt_no} msg="Email this receipt to the student again?" label="Resend" /></td>
            <td><Del action={removePayment} id={p.id} msg="Delete this payment? The student's outstanding balance will increase." /></td></tr>)}</tbody></table> : <Empty>No payments recorded yet.</Empty>}
      </Card>
    </DashShell>
  );
}
