import DashShell, { Card, Empty, Stat, Th } from "@/components/layout/DashShell";
import { createClient } from "@/lib/supabase/server";
import { dt } from "@/lib/format";
export const metadata = { title: "Attendance" };
export default async function Page() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const { data } = await sb.from("attendance").select("status,class_sessions(topic,starts_at)").eq("student_id", user!.id);
  const rows = ((data ?? []) as any[]).sort((a, b) => b.class_sessions?.starts_at.localeCompare(a.class_sessions?.starts_at));
  const n = rows.length; const ok = rows.filter((r) => r.status !== "absent").length;
  return (
    <DashShell title="Attendance" subtitle="Present and late both count as attended.">
      <section className="grid grid-cols-3 gap-4"><Stat label="Percentage" value={n ? `${Math.round((ok / n) * 100)}%` : "-"} /><Stat label="Classes attended" value={ok} /><Stat label="Total marked" value={n} /></section>
      <Card>{n ? <table className="w-full text-left text-sm"><thead><tr><Th>Class</Th><Th>Date</Th><Th>Status</Th></tr></thead><tbody>
        {rows.map((r, i) => <tr key={i} className="border-t border-white/10"><td className="py-3">{r.class_sessions?.topic}</td><td>{dt(r.class_sessions?.starts_at)}</td><td className="capitalize">{r.status}</td></tr>)}</tbody></table> : <Empty>No attendance has been marked yet.</Empty>}</Card>
    </DashShell>
  );
}
