import { revalidatePath } from "next/cache";
import DashShell, { Card, Empty } from "@/components/layout/DashShell";
import { createClient } from "@/lib/supabase/server";
import { dt } from "@/lib/format";
export const metadata = { title: "Notifications" };
async function markAll() {
  "use server";
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return;
  await sb.from("notifications").update({ is_read: true }).eq("user_id", user.id).eq("is_read", false);
  revalidatePath("/student/notifications");
}
export default async function Page() {
  const sb = await createClient();
  const { data } = await sb.from("notifications").select("id,title,body,is_read,created_at").order("created_at", { ascending: false }).limit(50);
  const unread = data?.filter((n) => !n.is_read).length ?? 0;
  return (
    <DashShell title="Notifications" subtitle={`${unread} unread`}>
      <Card>
        {unread > 0 && <form action={markAll} className="mb-4"><button className="btn-ghost !py-1.5">Mark all as read</button></form>}
        {data?.length ? <ul className="space-y-4">{data.map((n) => <li key={n.id} className={`border-t border-white/10 pt-4 first:border-0 first:pt-0 ${n.is_read ? "opacity-60" : ""}`}>
          <p className="font-medium">{!n.is_read && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-gold" />}{n.title}</p><p className="text-sm text-white/60">{n.body}</p><p className="text-xs text-white/40">{dt(n.created_at)}</p></li>)}</ul> : <Empty>No notifications yet.</Empty>}
      </Card>
    </DashShell>
  );
}
