import { redirect } from "next/navigation";
import DashShell, { Stat } from "@/components/layout/DashShell";
import { createClient } from "@/lib/supabase/server";
import { money } from "@/lib/courses";
import { signedAvatars } from "@/lib/avatars";

export const metadata = { title: "Student dashboard" };
const LABEL: Record<string, string> = { application_submitted: "Application submitted", under_review: "Under review", approved: "Approved", rejected: "Rejected", fee_pending: "Fee pending", enrolled: "Enrolled", completed: "Completed", inquiry: "Inquiry" };

export default async function StudentPage() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const [{ data: profile }, { data: enrolls }, { data: balances }, { data: next }, { data: att }] = await Promise.all([
    sb.from("profiles").select("full_name,avatar_url").eq("id", user.id).single(),
    sb.from("enrollments").select("ref_no,level,status,courses(title)").eq("student_id", user.id).order("created_at", { ascending: false }),
    sb.from("enrollment_balances").select("total_fee,paid,outstanding").eq("student_id", user.id),
    sb.from("class_sessions").select("topic,starts_at,platform,meeting_url").gte("starts_at", new Date().toISOString()).neq("status", "cancelled").order("starts_at").limit(1),
    sb.from("attendance").select("status").eq("student_id", user.id),
  ]);
  const total = att?.length ?? 0;
  const present = att?.filter((a) => a.status !== "absent").length ?? 0;
  const outstanding = balances?.reduce((s, b) => s + b.outstanding, 0) ?? 0;
  const nextClass = next?.[0];
  const av = await signedAvatars(sb, [profile ?? {}]);

  return (
    <DashShell title={`Welcome, ${profile?.full_name?.split(" ")[0] ?? "student"}`} subtitle="Your courses, classes and fees in one place." userName={profile?.full_name} avatarUrl={profile?.avatar_url ? av[profile.avatar_url] : null}>
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Courses applied" value={enrolls?.length ?? 0} />
        <Stat label="Attendance" value={total ? `${Math.round((present / total) * 100)}%` : "No data"} />
        <Stat label="Outstanding fee" value={money(outstanding)} />
        <Stat label="Next class" value={nextClass ? new Date(nextClass.starts_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "None"} />
      </section>
      <section className="glass-strong p-6">
        <h2 className="font-display text-xl">Next live class</h2>
        {nextClass ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-lg">{nextClass.topic}</p><p className="text-sm text-white/55">{new Date(nextClass.starts_at).toLocaleString("en-GB")}</p></div>
            {nextClass.meeting_url && <a href={nextClass.meeting_url} target="_blank" rel="noopener noreferrer" className="btn-gold">Join class</a>}
          </div>
        ) : <p className="mt-2 text-sm text-white/55">No class is scheduled yet. Classes appear here once your admission is approved and a batch is assigned.</p>}
      </section>
      <section className="glass overflow-x-auto p-6">
        <h2 className="font-display text-xl">My applications</h2>
        {enrolls?.length ? (
          <table className="mt-4 w-full min-w-[420px] text-left text-sm">
            <thead className="text-white/50"><tr><th className="pb-2 font-medium">Reference</th><th className="pb-2 font-medium">Course</th><th className="pb-2 font-medium">Level</th><th className="pb-2 font-medium">Status</th></tr></thead>
            <tbody>{enrolls.map((e) => (
              <tr key={e.ref_no} className="border-t border-white/10"><td className="py-3 font-mono text-champagne">{e.ref_no}</td>
                <td>{(e.courses as unknown as { title: string } | null)?.title}</td><td className="capitalize">{e.level}</td><td>{LABEL[e.status] ?? e.status}</td></tr>
            ))}</tbody>
          </table>
        ) : <p className="mt-2 text-sm text-white/55">You have not applied for a course yet.</p>}
      </section>
    </DashShell>
  );
}
