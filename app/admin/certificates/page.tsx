import { revalidatePath } from "next/cache";
import DashShell, { Card, Empty, Notice, Th } from "@/components/layout/DashShell";
import { requireAdmin, audit } from "@/lib/auth";
import { dt } from "@/lib/format";
import { Del } from "@/components/layout/ConfirmForm";
import { back } from "@/lib/flash";

export const metadata = { title: "Certificates" };

async function issue(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin();
  const id = String(fd.get("id"));
  const { data: e } = await sb.from("enrollments").select("status,student_id").eq("id", id).single();
  if (e?.status !== "completed") throw new Error("Only completed enrollments can get a certificate.");
  const { data: c, error } = await sb.from("certificates").insert({ enrollment_id: id, issued_by: user.id }).select("id,certificate_no").single();
  if (error) throw new Error(error.message);
  await sb.from("notifications").insert({ user_id: e.student_id, title: "Certificate available", body: `Your certificate ${c.certificate_no} is ready.` });
  await audit(sb, user.id, "certificate.issue", "certificates", c.id);
  revalidatePath("/admin/certificates");
}
async function revoke(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin(); const id = String(fd.get("id"));
  const { error } = await sb.from("certificates").delete().eq("id", id);
  if (error) back("/admin/certificates", "e", error.message);
  await audit(sb, user.id, "certificate.delete", "certificates", id);
  back("/admin/certificates", "m", "Certificate deleted.");
}
export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string; e?: string }> }) {
  const sp = await searchParams;
  const { sb } = await requireAdmin();
  const [{ data: ready }, { data: issued }] = await Promise.all([
    sb.from("enrollments").select("id,ref_no,level,profiles(full_name),courses(title),certificates(id)").eq("status", "completed"),
    sb.from("certificates").select("id,certificate_no,issued_at,enrollments(level,profiles(full_name),courses(title))").order("issued_at", { ascending: false }),
  ]);
  const waiting = (ready ?? []).filter((e: any) => !(Array.isArray(e.certificates) ? e.certificates.length : e.certificates));
  return (
    <DashShell role="admin" title="Certificates" subtitle="Issue a certificate only after you mark an enrollment as Completed (Overview page).">
      <Notice m={sp.m} e={sp.e} />
      <Card title="Ready to issue">
        {waiting.length ? <table className="w-full min-w-[520px] text-left text-sm"><tbody>{waiting.map((e: any) => <tr key={e.id} className="border-t border-white/10"><td className="py-3">{e.profiles?.full_name}</td><td>{e.courses?.title} <span className="capitalize text-white/45">({e.level})</span></td>
          <td><form action={issue}><input type="hidden" name="id" value={e.id} /><button className="btn-gold !px-3 !py-1.5">Issue certificate</button></form></td></tr>)}</tbody></table> : <Empty>No completed enrollments are waiting.</Empty>}
      </Card>
      <Card title="Issued certificates">
        {issued?.length ? <table className="w-full min-w-[560px] text-left text-sm"><thead><tr><Th>Certificate ID</Th><Th>Student</Th><Th>Course</Th><Th>Issued</Th><Th>Delete</Th></tr></thead><tbody>
          {issued.map((c: any) => <tr key={c.id} className="border-t border-white/10"><td className="py-3 font-mono"><a href={`/api/certificate/${c.certificate_no}`} target="_blank" rel="noopener noreferrer" className="text-champagne underline">{c.certificate_no}</a></td><td>{c.enrollments?.profiles?.full_name}</td><td>{c.enrollments?.courses?.title}</td><td>{dt(c.issued_at)}</td><td><Del action={revoke} id={c.id} msg="Delete this certificate? Its ID will stop verifying." /></td></tr>)}</tbody></table> : <Empty>None issued yet.</Empty>}
      </Card>
    </DashShell>
  );
}
