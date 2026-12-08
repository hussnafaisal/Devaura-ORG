import Link from "next/link";
import { revalidatePath } from "next/cache";
import DashShell, { Card, Empty, Notice, Th } from "@/components/layout/DashShell";
import { requireAdmin, audit } from "@/lib/auth";
import { dt } from "@/lib/format";
import { back } from "@/lib/flash";
import Avatar from "@/components/layout/Avatar";
import { signedAvatars } from "@/lib/avatars";
export const metadata = { title: "Attendance" };

async function mark(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin();
  const session = String(fd.get("session"));
  const rows = [...fd.entries()].filter(([k]) => k.startsWith("s_")).map(([k, v]) => ({
    session_id: session, student_id: k.slice(2), status: ["present", "absent", "late"].includes(String(v)) ? String(v) : "absent", marked_by: user.id, updated_at: new Date().toISOString() }));
  const here = `/admin/attendance?session=${session}`;
  if (!rows.length) back(here, "e", "No students to mark.");
  const { error } = await sb.from("attendance").upsert(rows, { onConflict: "session_id,student_id" });
  if (error) back(here, "e", "Attendance not saved: " + error.message);
  await audit(sb, user.id, "attendance.mark", "class_sessions", session, { count: rows.length });
  revalidatePath("/admin/attendance");
  back(here, "m", `Attendance saved for ${rows.length} students.`);
}
export default async function Page({ searchParams }: { searchParams: Promise<{ session?: string; m?: string; e?: string }> }) {
  const sp = await searchParams; const { session } = sp;
  const { sb } = await requireAdmin();
  const { data: sessions } = await sb.from("class_sessions").select("id,topic,starts_at,batch_id,batches(name)").neq("status", "cancelled").order("starts_at", { ascending: false }).limit(20);
  const current = sessions?.find((s: any) => s.id === session);
  let students: any[] = []; let existing: Record<string, string> = {};
  if (current) {
    const [{ data: en }, { data: at }] = await Promise.all([
      sb.from("enrollments").select("student_id,profiles(full_name,avatar_url)").eq("batch_id", current.batch_id).neq("status", "rejected"),
      sb.from("attendance").select("student_id,status").eq("session_id", current.id),
    ]);
    students = en ?? []; existing = Object.fromEntries((at ?? []).map((a: any) => [a.student_id, a.status]));
  }
  const av = await signedAvatars(sb, students.map((s: any) => s.profiles ?? {}));
  return (
    <DashShell role="admin" title="Attendance" subtitle="Pick a class, then mark each student. Every change is logged.">
      <Notice m={sp.m} e={sp.e} />
      <Card title="Choose a class">
        {sessions?.length ? <div className="flex flex-wrap gap-2">{sessions.map((s: any) => <Link key={s.id} href={`/admin/attendance?session=${s.id}`} className={s.id === session ? "btn-gold !py-1.5" : "btn-ghost !py-1.5"}>{s.topic} · {dt(s.starts_at)}</Link>)}</div> : <Empty>No classes yet. Schedule one first.</Empty>}
      </Card>
      {current && <Card title={`${current.topic} (${(current as any).batches?.name})`}>
        {students.length ? <form action={mark}><input type="hidden" name="session" value={current.id} />
          <table className="w-full text-left text-sm"><thead><tr><Th>Student</Th><Th>Status</Th></tr></thead><tbody>
            {students.map((s: any) => <tr key={s.student_id} className="border-t border-white/10"><td className="py-3"><div className="flex items-center gap-2"><Avatar url={av[s.profiles?.avatar_url]} name={s.profiles?.full_name} />{s.profiles?.full_name}</div></td>
              <td><select name={`s_${s.student_id}`} defaultValue={existing[s.student_id] ?? "present"} aria-label="Attendance" className="input !w-auto !py-1.5"><option value="present">Present</option><option value="late">Late</option><option value="absent">Absent</option></select></td></tr>)}</tbody></table>
          <button className="btn-gold mt-5">Save attendance</button></form> : <Empty>No students are placed in this batch yet. Open Batches, find the student under "Students waiting for a batch" and click Assign.</Empty>}
      </Card>}
    </DashShell>
  );
}
