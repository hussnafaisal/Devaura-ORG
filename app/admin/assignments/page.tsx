import Link from "next/link";
import { revalidatePath } from "next/cache";
import DashShell, { Card, Empty, Notice, Th } from "@/components/layout/DashShell";
import { requireAdmin, audit, notifyBatch } from "@/lib/auth";
import { dt, toPK } from "@/lib/format";
import { Del } from "@/components/layout/ConfirmForm";
import { back } from "@/lib/flash";

export const metadata = { title: "Assignments" };

async function create(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin();
  const batch = String(fd.get("batch")); const title = String(fd.get("title")).trim();
  const due = String(fd.get("due") || "");
  const { data, error } = await sb.from("assignments").insert({ batch_id: batch, title, instructions: String(fd.get("instructions") ?? ""), due_at: due ? toPK(due) : null, created_by: user.id }).select("id").single();
  if (error) throw new Error(error.message);
  await notifyBatch(sb, batch, "New assignment", `${title}${due ? ` - due ${dt(toPK(due))}` : ""}`);
  await audit(sb, user.id, "assignment.create", "assignments", data.id);
  revalidatePath("/admin/assignments");
}
async function review(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin();
  const id = String(fd.get("id"));
  const grade = String(fd.get("grade") ?? "").trim().slice(0, 20); const feedback = String(fd.get("feedback") ?? "").trim().slice(0, 2000);
  const { data: s } = await sb.from("assignment_submissions").update({ grade: grade || null, feedback: feedback || null }).eq("id", id).select("student_id,assignment_id").single();
  if (s) await sb.from("notifications").insert({ user_id: s.student_id, title: "Assignment reviewed", body: grade ? `You received grade ${grade}.` : "Your instructor left feedback." });
  await audit(sb, user.id, "assignment.review", "assignment_submissions", id, { grade });
  revalidatePath("/admin/assignments");
}
async function removeAssignment(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin(); const id = String(fd.get("id"));
  const { data: files } = await sb.from("assignment_submissions").select("file_path").eq("assignment_id", id);
  const paths = (files ?? []).map((f: any) => f.file_path).filter(Boolean);
  if (paths.length) await sb.storage.from("submissions").remove(paths);
  const { error } = await sb.from("assignments").delete().eq("id", id);
  if (error) back("/admin/assignments", "e", error.message);
  await audit(sb, user.id, "assignment.delete", "assignments", id);
  back("/admin/assignments", "m", "Assignment and its submissions deleted.");
}
export default async function Page({ searchParams }: { searchParams: Promise<{ a?: string; m?: string; e?: string }> }) {
  const sp = await searchParams; const { a } = sp;
  const { sb } = await requireAdmin();
  const [{ data: batches }, { data: list }] = await Promise.all([
    sb.from("batches").select("id,name").eq("is_open", true),
    sb.from("assignments").select("id,title,due_at,batches(name),assignment_submissions(count)").order("created_at", { ascending: false }),
  ]);
  let subs: any[] = [];
  if (a) {
    const { data } = await sb.from("assignment_submissions").select("id,note,file_path,feedback,grade,submitted_at,profiles(full_name),assignments(due_at,title)").eq("assignment_id", a).order("submitted_at");
    subs = await Promise.all((data ?? []).map(async (s: any) => ({ ...s, url: s.file_path ? (await sb.storage.from("submissions").createSignedUrl(s.file_path, 600)).data?.signedUrl : null })));
  }
  return (
    <DashShell role="admin" title="Assignments" subtitle="Create assignments, review submissions, give feedback and grades.">
      <Notice m={sp.m} e={sp.e} />
      <Card title="Create an assignment">
        {batches?.length ? <form action={create} className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="batch">Batch</label><select id="batch" name="batch" required className="input">{batches.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
          <div><label className="label" htmlFor="title">Title</label><input id="title" name="title" required className="input" /></div>
          <div><label className="label" htmlFor="due">Deadline (Pakistan time)</label><input id="due" name="due" type="datetime-local" className="input" /></div>
          <div><label className="label" htmlFor="instructions">Instructions</label><input id="instructions" name="instructions" className="input" /></div>
          <button className="btn-gold sm:col-span-2">Create and notify students</button>
        </form> : <Empty>Create a batch first.</Empty>}
      </Card>
      <Card title="All assignments">
        {list?.length ? <table className="w-full min-w-[560px] text-left text-sm"><thead><tr><Th>Title</Th><Th>Batch</Th><Th>Due</Th><Th>Submissions</Th><Th>Review</Th><Th>Delete</Th></tr></thead><tbody>
          {list.map((x: any) => <tr key={x.id} className="border-t border-white/10"><td className="py-3">{x.title}</td><td>{x.batches?.name}</td><td>{x.due_at ? dt(x.due_at) : "-"}</td><td>{x.assignment_submissions?.[0]?.count ?? 0}</td><td><Link href={`/admin/assignments?a=${x.id}`} className="btn-ghost !px-3 !py-1">Open</Link></td><td><Del action={removeAssignment} id={x.id} msg="Delete this assignment and all submissions?" /></td></tr>)}</tbody></table> : <Empty>No assignments yet.</Empty>}
      </Card>
      {a && <Card title="Submissions">
        {subs.length ? <ul className="space-y-6">{subs.map((s) => (
          <li key={s.id} className="border-t border-white/10 pt-5 first:border-0 first:pt-0">
            <p className="font-medium">{s.profiles?.full_name} <span className="text-xs text-white/45">· {dt(s.submitted_at)}{s.assignments?.due_at && s.submitted_at > s.assignments.due_at ? " · LATE" : ""}</span></p>
            {s.note && <p className="mt-1 text-sm text-white/60">{s.note}</p>}
            {s.url && <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-champagne underline">Open submitted file</a>}
            <form action={review} className="mt-3 grid gap-3 sm:grid-cols-[120px_1fr_auto]"><input type="hidden" name="id" value={s.id} />
              <input name="grade" defaultValue={s.grade ?? ""} placeholder="Grade" aria-label="Grade" className="input" /><input name="feedback" defaultValue={s.feedback ?? ""} placeholder="Feedback" aria-label="Feedback" className="input" /><button className="btn-gold">Save</button></form>
          </li>))}</ul> : <Empty>No submissions for this assignment yet.</Empty>}
      </Card>}
    </DashShell>
  );
}
