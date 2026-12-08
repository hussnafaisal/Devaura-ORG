import { revalidatePath } from "next/cache";
import DashShell, { Card, Empty } from "@/components/layout/DashShell";
import { createClient } from "@/lib/supabase/server";
import { dt } from "@/lib/format";
export const metadata = { title: "Assignments" };
const OK = ["application/pdf", "application/zip", "image/png", "image/jpeg", "text/plain", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

async function submit(fd: FormData) {
  "use server";
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) throw new Error("Please log in.");
  const aid = String(fd.get("assignment")); const note = String(fd.get("note") ?? "").slice(0, 2000);
  const file = fd.get("file") as File | null;
  const row: Record<string, unknown> = { assignment_id: aid, student_id: user.id, note, submitted_at: new Date().toISOString() };
  if (file && file.size > 0) {
    if (file.size > 4 * 1024 * 1024) throw new Error("File is larger than 4 MB.");
    if (!OK.includes(file.type)) throw new Error("Allowed files: PDF, ZIP, PNG, JPG, TXT, DOCX.");
    const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
    const path = `${user.id}/${aid}/${Date.now()}-${safe}`;
    const { error } = await sb.storage.from("submissions").upload(path, file, { contentType: file.type });
    if (error) throw new Error(error.message);
    row.file_path = path;
  } else if (!note) throw new Error("Add a note or attach a file.");
  const { error } = await sb.from("assignment_submissions").upsert(row, { onConflict: "assignment_id,student_id" });
  if (error) throw new Error(error.message);
  revalidatePath("/student/assignments");
}
export default async function Page() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const [{ data: list }, { data: subs }] = await Promise.all([
    sb.from("assignments").select("id,title,instructions,due_at,batches(name)").order("due_at", { nullsFirst: false }),
    sb.from("assignment_submissions").select("assignment_id,note,file_path,feedback,grade,submitted_at").eq("student_id", user!.id),
  ]);
  const by = Object.fromEntries((subs ?? []).map((s: any) => [s.assignment_id, s]));
  return (
    <DashShell title="Assignments" subtitle="Submit before the deadline. You can resubmit until it is graded.">
      {list?.length ? list.map((a: any) => { const s = by[a.id]; return (
        <Card key={a.id}>
          <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="font-display text-xl">{a.title}</h2><p className="text-sm text-white/55">{a.batches?.name}{a.due_at ? ` · due ${dt(a.due_at)}` : ""}</p></div>
            <span className={`rounded-full px-3 py-1 text-xs ${s ? "bg-gold/20 text-champagne" : "bg-white/10 text-white/60"}`}>{s ? (s.grade ? `Graded: ${s.grade}` : "Submitted") : "Pending"}</span></div>
          {a.instructions && <p className="mt-3 text-sm text-white/65">{a.instructions}</p>}
          {s?.feedback && <p className="mt-3 rounded-xl bg-white/5 p-3 text-sm"><span className="text-champagne">Feedback:</span> {s.feedback}</p>}
          {!s?.grade && <form action={submit} className="mt-4 grid gap-3"><input type="hidden" name="assignment" value={a.id} />
            <input name="note" defaultValue={s?.note ?? ""} placeholder="Note or link to your work" aria-label="Note" className="input" />
            <input name="file" type="file" accept=".pdf,.zip,.png,.jpg,.jpeg,.txt,.docx" aria-label="File" className="input file:mr-3 file:rounded-full file:border-0 file:bg-gold file:px-3 file:py-1 file:text-ink" />
            <button className="btn-gold justify-self-start">{s ? "Resubmit" : "Submit"}</button></form>}
        </Card>); }) : <Card><Empty>No assignments yet.</Empty></Card>}
    </DashShell>
  );
}
