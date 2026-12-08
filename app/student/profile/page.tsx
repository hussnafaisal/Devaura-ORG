import { revalidatePath } from "next/cache";
import DashShell, { Card, Notice } from "@/components/layout/DashShell";
import { createClient } from "@/lib/supabase/server";
import { signedAvatars } from "@/lib/avatars";
import { back } from "@/lib/flash";
export const metadata = { title: "My profile" };
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

async function save(fd: FormData) {
  "use server";
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) back("/login", "e", "Please log in.");
  const upd: Record<string, unknown> = {};
  for (const k of ["phone", "whatsapp", "city", "education"]) { const v = String(fd.get(k) ?? "").trim().slice(0, 80); if (v) upd[k] = v; }
  const file = fd.get("photo") as File | null;
  if (file && file.size > 0) {
    const ext = TYPES[file.type];
    if (!ext) back("/student/profile", "e", "Photo must be a JPG, PNG or WebP image.");
    if (file.size > 2 * 1024 * 1024) back("/student/profile", "e", "Photo must be smaller than 2 MB.");
    const { data: old } = await sb.from("profiles").select("avatar_url").eq("id", user!.id).single();
    const path = `${user!.id}/avatar-${Date.now()}.${ext}`;
    const { error } = await sb.storage.from("avatars").upload(path, file, { contentType: file.type });
    if (error) back("/student/profile", "e", "Photo not saved: " + error.message);
    upd.avatar_url = path;
    if (old?.avatar_url) await sb.storage.from("avatars").remove([old.avatar_url]);
  }
  if (Object.keys(upd).length) {
    const { error } = await sb.from("profiles").update({ ...upd, updated_at: new Date().toISOString() }).eq("id", user!.id);
    if (error) back("/student/profile", "e", error.message);
  }
  revalidatePath("/student", "layout");
  back("/student/profile", "m", "Profile saved.");
}
export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string; e?: string }> }) {
  const sp = await searchParams;
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const { data: p } = await sb.from("profiles").select("full_name,father_name,email,phone,whatsapp,city,education,avatar_url").eq("id", user!.id).single();
  const av = await signedAvatars(sb, [p ?? {}]);
  return (
    <DashShell title="My profile" subtitle="Your photo is shown to the academy admin next to your name." userName={p?.full_name} avatarUrl={p?.avatar_url ? av[p.avatar_url] : null}>
      <Notice m={sp.m} e={sp.e} />
      <Card>
        <form action={save} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label" htmlFor="photo">Profile photo (JPG, PNG or WebP, up to 2 MB)</label>
            <input id="photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="input file:mr-3 file:rounded-full file:border-0 file:bg-gold file:px-3 file:py-1 file:text-ink" /></div>
          <div><label className="label">Name</label><p className="input opacity-70">{p?.full_name}</p></div>
          <div><label className="label">Email</label><p className="input break-all opacity-70">{p?.email}</p></div>
          {([["phone", "Phone"], ["whatsapp", "WhatsApp"], ["city", "City"], ["education", "Education"]] as const).map(([k, l]) => (
            <div key={k}><label className="label" htmlFor={k}>{l}</label><input id={k} name={k} defaultValue={(p as any)?.[k] ?? ""} className="input" /></div>))}
          <button className="btn-gold sm:col-span-2">Save profile</button>
        </form>
      </Card>
    </DashShell>
  );
}
