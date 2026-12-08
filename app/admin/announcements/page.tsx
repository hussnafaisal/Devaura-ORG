import { revalidatePath } from "next/cache";
import DashShell, { Card, Empty, Notice } from "@/components/layout/DashShell";
import { requireAdmin, audit, notifyBatch } from "@/lib/auth";
import { dt } from "@/lib/format";
import { Del } from "@/components/layout/ConfirmForm";
import { back } from "@/lib/flash";

export const metadata = { title: "Announcements" };

async function post(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin();
  const batch = String(fd.get("batch") || "") || null;
  const title = String(fd.get("title")).trim(); const body = String(fd.get("body") ?? "");
  const { data, error } = await sb.from("announcements").insert({ batch_id: batch, title, body, created_by: user.id }).select("id").single();
  if (error) throw new Error(error.message);
  await notifyBatch(sb, batch, title, body);
  await audit(sb, user.id, "announcement.post", "announcements", data.id);
  revalidatePath("/admin/announcements");
}
async function removeAnn(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin(); const id = String(fd.get("id"));
  const { error } = await sb.from("announcements").delete().eq("id", id);
  if (error) back("/admin/announcements", "e", error.message);
  await audit(sb, user.id, "announcement.delete", "announcements", id);
  back("/admin/announcements", "m", "Announcement deleted.");
}
export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string; e?: string }> }) {
  const sp = await searchParams;
  const { sb } = await requireAdmin();
  const [{ data: batches }, { data: list }] = await Promise.all([
    sb.from("batches").select("id,name"), sb.from("announcements").select("id,title,body,created_at,batches(name)").order("created_at", { ascending: false }).limit(20),
  ]);
  return (
    <DashShell role="admin" title="Announcements" subtitle="Posts also reach students as in-app notifications.">
      <Notice m={sp.m} e={sp.e} />
      <Card title="New announcement">
        <form action={post} className="grid gap-4">
          <div><label className="label" htmlFor="batch">Audience</label><select id="batch" name="batch" className="input"><option value="">All students</option>{batches?.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
          <div><label className="label" htmlFor="title">Title</label><input id="title" name="title" required className="input" /></div>
          <div><label className="label" htmlFor="body">Message</label><textarea id="body" name="body" rows={3} className="input" /></div>
          <button className="btn-gold">Post announcement</button>
        </form>
      </Card>
      <Card title="Recent announcements">
        {list?.length ? <ul className="space-y-4">{list.map((a: any) => <li key={a.id} className="border-t border-white/10 pt-4 first:border-0 first:pt-0"><p className="font-medium">{a.title} <span className="text-xs text-white/45">· {a.batches?.name ?? "All students"} · {dt(a.created_at)}</span></p><p className="text-sm text-white/60">{a.body}</p><div className="mt-2"><Del action={removeAnn} id={a.id} msg="Delete this announcement?" /></div></li>)}</ul> : <Empty>Nothing posted yet.</Empty>}
      </Card>
    </DashShell>
  );
}
