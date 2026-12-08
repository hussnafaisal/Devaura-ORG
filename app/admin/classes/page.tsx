import { revalidatePath } from "next/cache";
import DashShell, { Card, Empty, Notice, Th } from "@/components/layout/DashShell";
import { requireAdmin, audit, notifyBatch } from "@/lib/auth";
import { dt, toPK } from "@/lib/format";
import { Del } from "@/components/layout/ConfirmForm";
import { back } from "@/lib/flash";

export const metadata = { title: "Live classes" };

async function schedule(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin();
  const batch = String(fd.get("batch")); const topic = String(fd.get("topic")).trim();
  const starts = toPK(String(fd.get("starts"))); const ends = toPK(String(fd.get("ends")));
  if (new Date(ends) <= new Date(starts)) throw new Error("End time must be after start time.");
  const url = String(fd.get("url") || "");
  if (url && !/^https:\/\//i.test(url)) throw new Error("Meeting link must start with https://");
  const { data, error } = await sb.from("class_sessions").insert({ batch_id: batch, topic, starts_at: starts, ends_at: ends, platform: String(fd.get("platform")), meeting_url: url || null, instructions: String(fd.get("instructions") ?? "") }).select("id").single();
  if (error) throw new Error(error.message);
  await notifyBatch(sb, batch, "New class scheduled", `${topic} - ${dt(starts)}`);
  await audit(sb, user.id, "class.schedule", "class_sessions", data.id, { topic });
  revalidatePath("/admin/classes");
}
async function cancel(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin();
  const id = String(fd.get("id"));
  const { data: s } = await sb.from("class_sessions").update({ status: "cancelled" }).eq("id", id).select("batch_id,topic").single();
  if (s) await notifyBatch(sb, s.batch_id, "Class cancelled", `${s.topic} has been cancelled.`);
  await audit(sb, user.id, "class.cancel", "class_sessions", id);
  revalidatePath("/admin/classes");
}
async function removeClass(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin(); const id = String(fd.get("id"));
  const { error } = await sb.from("class_sessions").delete().eq("id", id);
  if (error) back("/admin/classes", "e", error.message);
  await audit(sb, user.id, "class.delete", "class_sessions", id);
  back("/admin/classes", "m", "Class deleted.");
}
export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string; e?: string }> }) {
  const sp = await searchParams;
  const { sb } = await requireAdmin();
  const [{ data: batches }, { data: sessions }] = await Promise.all([
    sb.from("batches").select("id,name,courses(title)").eq("is_open", true),
    sb.from("class_sessions").select("id,topic,starts_at,platform,meeting_url,status,batches(name)").order("starts_at", { ascending: false }).limit(40),
  ]);
  return (
    <DashShell role="admin" title="Live classes" subtitle="Schedule Zoom or Google Meet classes. Times are in Pakistan time.">
      <Notice m={sp.m} e={sp.e} />
      <Card title="Schedule a class">
        {batches?.length ? <form action={schedule} className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="batch">Batch</label><select id="batch" name="batch" required className="input">{batches.map((b: any) => <option key={b.id} value={b.id}>{b.name} ({b.courses?.title})</option>)}</select></div>
          <div><label className="label" htmlFor="topic">Topic</label><input id="topic" name="topic" required className="input" /></div>
          <div><label className="label" htmlFor="starts">Starts</label><input id="starts" name="starts" type="datetime-local" required className="input" /></div>
          <div><label className="label" htmlFor="ends">Ends</label><input id="ends" name="ends" type="datetime-local" required className="input" /></div>
          <div><label className="label" htmlFor="platform">Platform</label><select id="platform" name="platform" className="input"><option value="zoom">Zoom</option><option value="google_meet">Google Meet</option></select></div>
          <div><label className="label" htmlFor="url">Meeting link (https://)</label><input id="url" name="url" type="url" className="input" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="instructions">Instructions</label><input id="instructions" name="instructions" className="input" /></div>
          <button className="btn-gold sm:col-span-2">Schedule and notify students</button>
        </form> : <Empty>Create a batch first (Batches page).</Empty>}
      </Card>
      <Card title="Recent and upcoming classes">
        {sessions?.length ? <table className="w-full min-w-[640px] text-left text-sm"><thead><tr><Th>When</Th><Th>Topic</Th><Th>Batch</Th><Th>Status</Th><Th>Cancel</Th><Th>Delete</Th></tr></thead><tbody>
          {sessions.map((s: any) => <tr key={s.id} className="border-t border-white/10"><td className="py-3">{dt(s.starts_at)}</td><td>{s.topic}</td><td>{s.batches?.name}</td><td className="capitalize">{s.status}</td>
            <td>{s.status === "scheduled" && <form action={cancel}><input type="hidden" name="id" value={s.id} /><button className="btn-ghost !px-3 !py-1">Cancel</button></form>}</td><td><Del action={removeClass} id={s.id} msg="Delete this class and its attendance?" /></td></tr>)}</tbody></table> : <Empty>No classes scheduled yet.</Empty>}
      </Card>
    </DashShell>
  );
}
