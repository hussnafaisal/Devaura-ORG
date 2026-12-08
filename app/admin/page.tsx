import { revalidatePath } from "next/cache";
import DashShell, { Stat } from "@/components/layout/DashShell";
import { createClient } from "@/lib/supabase/server";
import { money } from "@/lib/courses";
import Avatar from "@/components/layout/Avatar";
import { Del } from "@/components/layout/ConfirmForm";
import { signedAvatars } from "@/lib/avatars";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Admin dashboard" };
const STATUSES = ["under_review", "approved", "rejected", "fee_pending", "enrolled", "completed"] as const;

async function setStatus(fd: FormData) {
  "use server";
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return;
  const { data: me } = await sb.from("profiles").select("role").eq("id", user.id).single();
  if (me?.role !== "admin" && me?.role !== "super_admin") return;
  const id = String(fd.get("id")); const status = String(fd.get("status"));
  if (!(STATUSES as readonly string[]).includes(status)) return;
  const { data: e } = await sb.from("enrollments").update({ status, updated_at: new Date().toISOString() }).eq("id", id).select("student_id,ref_no").single();
  await sb.from("audit_logs").insert({ actor_id: user.id, action: "enrollment.status", entity: "enrollments", entity_id: id, details: { status } });
  if (e) await sb.from("notifications").insert({ user_id: e.student_id, title: "Application update", body: `Your application ${e.ref_no} is now: ${status.replace("_", " ")}.` });
  revalidatePath("/admin");
}

async function removeApp(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin(); const id = String(fd.get("id"));
  await sb.from("enrollments").delete().eq("id", id);
  await sb.from("audit_logs").insert({ actor_id: user.id, action: "enrollment.delete", entity: "enrollments", entity_id: id });
  revalidatePath("/admin");
}
export default async function AdminPage() {
  const sb = await createClient();
  const count = (t: string, f?: (q: any) => any) => { const q = sb.from(t).select("*", { count: "exact", head: true }); return (f ? f(q) : q).then((r: any) => r.count ?? 0); };
  const [students, pending, active, batches, pay, apps] = await Promise.all([
    count("profiles", (q) => q.eq("role", "student")),
    count("enrollments", (q) => q.in("status", ["application_submitted", "under_review"])),
    count("enrollments", (q) => q.eq("status", "enrolled")),
    count("batches", (q) => q.eq("is_open", true)),
    sb.from("payments").select("amount"),
    sb.from("enrollments").select("id,ref_no,level,status,created_at,courses(title),profiles(full_name,whatsapp,avatar_url)").order("created_at", { ascending: false }).limit(25),
  ]);
  const collected = pay.data?.reduce((s, p) => s + p.amount, 0) ?? 0;
  const av = await signedAvatars(sb, (apps.data ?? []).map((a: any) => a.profiles ?? {}));

  return (
    <DashShell role="admin" title="Admin dashboard" subtitle="Live numbers from your database.">
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Stat label="Total students" value={students} /><Stat label="Pending applications" value={pending} />
        <Stat label="Active students" value={active} /><Stat label="Open batches" value={batches} /><Stat label="Fees collected" value={money(collected)} />
      </section>
      <section className="glass overflow-x-auto p-6">
        <h2 className="font-display text-xl">Applications</h2>
        {apps.data?.length ? (
          <table className="mt-4 w-full min-w-[720px] text-left text-sm">
            <thead className="text-white/50"><tr><th className="pb-2 font-medium">Ref</th><th className="pb-2 font-medium">Student</th><th className="pb-2 font-medium">Course</th><th className="pb-2 font-medium">Status</th><th className="pb-2 font-medium">Update</th></tr></thead>
            <tbody>{apps.data.map((a: any) => (
              <tr key={a.id} className="border-t border-white/10">
                <td className="py-3 font-mono text-champagne">{a.ref_no}</td>
                <td><div className="flex items-center gap-2"><Avatar url={av[a.profiles?.avatar_url]} name={a.profiles?.full_name} /><div>{a.profiles?.full_name}<br /><a className="text-xs text-white/45 hover:text-champagne" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${String(a.profiles?.whatsapp ?? "").replace(/\D/g, "")}?text=${encodeURIComponent(`Assalam o Alaikum, DEVAURA CREATIVE: your application ${a.ref_no} status is ${a.status.replace("_", " ")}.`)}`}>Message on WhatsApp</a></div></div></td>
                <td>{a.courses?.title} <span className="text-white/45 capitalize">({a.level})</span></td>
                <td className="capitalize">{a.status.replace("_", " ")}</td>
                <td><form action={setStatus} className="flex gap-2"><input type="hidden" name="id" value={a.id} />
                  <select name="status" defaultValue={a.status} aria-label="New status" className="input !w-auto !py-1.5">{STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select>
                  <button className="btn-gold !px-3 !py-1.5">Save</button></form><div className="mt-2"><Del action={removeApp} id={a.id} msg="Delete this application and its payments?" /></div></td>
              </tr>))}</tbody>
          </table>
        ) : <p className="mt-2 text-sm text-white/55">No applications yet.</p>}
      </section>
    </DashShell>
  );
}
