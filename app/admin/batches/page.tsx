import DashShell, { Card, Empty, Notice, Th } from "@/components/layout/DashShell";
import { Del } from "@/components/layout/ConfirmForm";
import { requireAdmin, audit } from "@/lib/auth";
import { back } from "@/lib/flash";
export const metadata = { title: "Batches" };
const P = "/admin/batches";

async function addBatch(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin();
  const { data, error } = await sb.from("batches").insert({ course_id: String(fd.get("course")), name: String(fd.get("name")).trim(), timing: String(fd.get("timing") ?? ""), start_date: String(fd.get("start") || "") || null }).select("id").single();
  if (error) back(P, "e", error.message);
  await audit(sb, user.id, "batch.create", "batches", data!.id);
  back(P, "m", "Batch created.");
}
async function removeBatch(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin(); const id = String(fd.get("id"));
  const { error } = await sb.from("batches").delete().eq("id", id);
  if (error) back(P, "e", error.message);
  await audit(sb, user.id, "batch.delete", "batches", id);
  back(P, "m", "Batch deleted. Its students are now unassigned.");
}
async function assign(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin();
  const id = String(fd.get("id")); const batch = String(fd.get("batch"));
  if (!batch) back(P, "e", "Select a batch first.");
  const { data: e } = await sb.from("enrollments").select("status,student_id,ref_no").eq("id", id).single();
  if (!e) back(P, "e", "Application not found.");
  const early = ["inquiry", "application_submitted", "under_review", "approved"].includes(e!.status);
  const { error } = await sb.from("enrollments").update({ batch_id: batch, status: early ? "fee_pending" : e!.status, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) back(P, "e", error.message);
  await sb.from("notifications").insert({ user_id: e!.student_id, title: "Batch assigned", body: `You have been placed in a batch for application ${e!.ref_no}. Check Live classes.` });
  await audit(sb, user.id, "batch.assign", "enrollments", id, { batch });
  back(P, "m", `Student placed in batch (${e!.ref_no}).`);
}
async function unassign(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin(); const id = String(fd.get("id"));
  const { error } = await sb.from("enrollments").update({ batch_id: null }).eq("id", id);
  if (error) back(P, "e", error.message);
  await audit(sb, user.id, "batch.unassign", "enrollments", id);
  back(P, "m", "Student removed from the batch.");
}
export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string; e?: string }> }) {
  const sp = await searchParams;
  const { sb } = await requireAdmin();
  const [{ data: courses }, { data: batches }, { data: waiting }, { data: placed }] = await Promise.all([
    sb.from("courses").select("id,title").eq("is_active", true).order("title"),
    sb.from("batches").select("id,name,timing,start_date,course_id,courses(title)").order("created_at", { ascending: false }),
    sb.from("enrollments").select("id,ref_no,course_id,status,profiles(full_name),courses(title)").is("batch_id", null).neq("status", "rejected").neq("status", "completed").order("created_at"),
    sb.from("enrollments").select("id,ref_no,batch_id,profiles(full_name),courses(title),batches(name)").not("batch_id", "is", null).order("created_at", { ascending: false }),
  ]);
  return (
    <DashShell role="admin" title="Batches" subtitle="Create batches, then place students in them. Placing a student unlocks their live classes.">
      <Notice m={sp.m} e={sp.e} />
      <Card title="Create a batch">
        <form action={addBatch} className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="course">Course</label><select id="course" name="course" required className="input">{courses?.map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
          <div><label className="label" htmlFor="name">Batch name</label><input id="name" name="name" required placeholder="Evening Batch Jan 2027" className="input" /></div>
          <div><label className="label" htmlFor="timing">Timing</label><input id="timing" name="timing" placeholder="Mon-Wed-Fri 7:00 PM" className="input" /></div>
          <div><label className="label" htmlFor="start">Start date</label><input id="start" name="start" type="date" className="input" /></div>
          <button className="btn-gold sm:col-span-2">Create batch</button>
        </form>
      </Card>
      <Card title="Students waiting for a batch">
        {waiting?.length ? <table className="w-full min-w-[640px] text-left text-sm"><thead><tr><Th>Ref</Th><Th>Student</Th><Th>Course</Th><Th>Status</Th><Th>Place in batch</Th></tr></thead><tbody>
          {waiting.map((e: any) => { const opts = batches?.filter((b: any) => b.course_id === e.course_id) ?? []; return (
            <tr key={e.id} className="border-t border-white/10"><td className="py-3 font-mono text-champagne">{e.ref_no}</td><td>{e.profiles?.full_name}</td><td>{e.courses?.title}</td><td className="capitalize">{e.status.replace(/_/g, " ")}</td>
              <td>{opts.length ? <form action={assign} className="flex gap-2"><input type="hidden" name="id" value={e.id} />
                <select name="batch" required defaultValue="" aria-label="Batch" className="input !w-auto !py-1.5"><option value="" disabled>Select batch</option>{opts.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
                <button className="btn-gold !px-3 !py-1.5">Assign</button></form> : <span className="text-xs text-white/45">Create a batch for {e.courses?.title} first</span>}</td></tr>); })}</tbody></table>
          : <Empty>No students are waiting. New applications appear here automatically.</Empty>}
      </Card>
      <Card title="Students placed in batches">
        {placed?.length ? <table className="w-full min-w-[560px] text-left text-sm"><thead><tr><Th>Student</Th><Th>Course</Th><Th>Batch</Th><Th>Action</Th></tr></thead><tbody>
          {placed.map((e: any) => <tr key={e.id} className="border-t border-white/10"><td className="py-3">{e.profiles?.full_name} <span className="font-mono text-xs text-white/40">{e.ref_no}</span></td><td>{e.courses?.title}</td><td>{e.batches?.name}</td>
            <td><Del action={unassign} id={e.id} msg="Remove this student from the batch?" label="Remove" /></td></tr>)}</tbody></table> : <Empty>Nobody is placed in a batch yet.</Empty>}
      </Card>
      <Card title="All batches">
        {batches?.length ? <table className="w-full min-w-[600px] text-left text-sm"><thead><tr><Th>Batch</Th><Th>Course</Th><Th>Timing</Th><Th>Starts</Th><Th>Delete</Th></tr></thead><tbody>
          {batches.map((b: any) => <tr key={b.id} className="border-t border-white/10"><td className="py-3">{b.name}</td><td>{b.courses?.title}</td><td>{b.timing}</td><td>{b.start_date ?? "-"}</td>
            <td><Del action={removeBatch} id={b.id} msg="Delete this batch? Its classes, assignments and attendance are deleted too." /></td></tr>)}</tbody></table> : <Empty>No batches yet.</Empty>}
      </Card>
    </DashShell>
  );
}
