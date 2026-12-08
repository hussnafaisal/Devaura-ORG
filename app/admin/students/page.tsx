import DashShell, { Card, Empty, Th } from "@/components/layout/DashShell";
import { createClient } from "@/lib/supabase/server";
import Avatar from "@/components/layout/Avatar";
import { signedAvatars } from "@/lib/avatars";
export const metadata = { title: "Students" };
export default async function Page() {
  const sb = await createClient();
  const { data } = await sb.from("profiles").select("id,full_name,father_name,email,phone,whatsapp,city,education,avatar_url,created_at,enrollments(count)").eq("role", "student").order("created_at", { ascending: false });
  const av = await signedAvatars(sb, data ?? []);
  return (
    <DashShell role="admin" title="Students" subtitle={`${data?.length ?? 0} registered students`}>
      <Card>
        {data?.length ? <table className="w-full min-w-[720px] text-left text-sm"><thead><tr><Th>Name</Th><Th>Contact</Th><Th>City</Th><Th>Education</Th><Th>Applications</Th></tr></thead>
          <tbody>{data.map((s: any) => <tr key={s.id} className="border-t border-white/10"><td className="py-3"><div className="flex items-center gap-3"><Avatar url={av[s.avatar_url]} name={s.full_name} size={44} /><div>{s.full_name}<br /><span className="text-xs text-white/45">s/o {s.father_name}</span></div></div></td>
            <td>{s.email}<br /><span className="text-xs text-white/45">{s.phone}</span></td><td>{s.city}</td><td>{s.education}</td><td>{s.enrollments?.[0]?.count ?? 0}</td></tr>)}</tbody></table> : <Empty>No students yet.</Empty>}
      </Card>
    </DashShell>
  );
}
