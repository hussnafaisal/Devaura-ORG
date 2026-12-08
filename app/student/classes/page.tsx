import DashShell, { Card, Empty } from "@/components/layout/DashShell";
import { createClient } from "@/lib/supabase/server";
import { dt } from "@/lib/format";
export const metadata = { title: "Live classes" };
export default async function Page() {
  const sb = await createClient();
  const { data } = await sb.from("class_sessions").select("id,topic,starts_at,ends_at,platform,meeting_url,instructions,status,batches(name)").gte("ends_at", new Date(Date.now() - 864e5).toISOString()).order("starts_at");
  return (
    <DashShell title="Live classes" subtitle="Your upcoming classes. Join links appear only for your own batch.">
      <Card>
        {data?.length ? <ul className="space-y-4">{data.map((s: any) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 first:border-0 first:pt-0">
            <div><p className="text-lg">{s.topic} {s.status === "cancelled" && <span className="ml-2 rounded-full bg-red-500/20 px-2 py-0.5 text-xs text-red-200">Cancelled</span>}</p>
              <p className="text-sm text-white/55">{dt(s.starts_at)} · {s.batches?.name} · {s.platform === "zoom" ? "Zoom" : "Google Meet"}</p>
              {s.instructions && <p className="mt-1 text-sm text-white/45">{s.instructions}</p>}</div>
            {s.status !== "cancelled" && s.meeting_url && <a href={s.meeting_url} target="_blank" rel="noopener noreferrer" className="btn-gold">Join class</a>}
          </li>))}</ul> : <Empty>No classes yet. Once the admin approves your admission and places you in a batch, your classes appear here.</Empty>}
      </Card>
    </DashShell>
  );
}
