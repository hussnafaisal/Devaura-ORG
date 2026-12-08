import { revalidatePath } from "next/cache";
import DashShell, { Card, Notice, Th } from "@/components/layout/DashShell";
import { requireAdmin, audit } from "@/lib/auth";
import { Del } from "@/components/layout/ConfirmForm";
import { back } from "@/lib/flash";

import { slugify } from "@/lib/format";
import { money, months } from "@/lib/courses";
export const metadata = { title: "Courses" };

async function addCourse(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin();
  const title = String(fd.get("title")).trim();
  const { data: c, error } = await sb.from("courses").insert({
    title, slug: slugify(title), description: String(fd.get("description") ?? ""),
    technologies: String(fd.get("technologies") ?? "").split(",").map((s) => s.trim()).filter(Boolean),
    duration_months: Number(fd.get("duration")), original_fee: Number(fd.get("fee")), discount_percent: Number(fd.get("discount") || 40),
  }).select("id").single();
  if (error) throw new Error(error.message);
  await sb.from("course_levels").insert(["basic", "intermediate", "advanced"].map((level) => ({ course_id: c.id, level })));
  await audit(sb, user.id, "course.create", "courses", c.id, { title });
  revalidatePath("/admin/courses");
}
async function toggle(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin();
  const id = String(fd.get("id")); const active = fd.get("active") === "true";
  await sb.from("courses").update({ is_active: !active }).eq("id", id);
  await audit(sb, user.id, "course.toggle", "courses", id, { is_active: !active });
  revalidatePath("/admin/courses");
}
async function remove(fd: FormData) {
  "use server";
  const { sb, user } = await requireAdmin(); const id = String(fd.get("id"));
  const { error } = await sb.from("courses").delete().eq("id", id);
  if (error) back("/admin/courses", "e", error.code === "23503" ? "This course has student applications, so it cannot be deleted. Disable it instead." : error.message);
  await audit(sb, user.id, "course.delete", "courses", id);
  back("/admin/courses", "m", "Course deleted.");
}
export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string; e?: string }> }) {
  const sp = await searchParams;
  const { sb } = await requireAdmin();
  const { data } = await sb.from("courses").select("*").order("original_fee");
  return (
    <DashShell role="admin" title="Courses" subtitle="Add courses without touching code. Discount is calculated automatically.">
      <Notice m={sp.m} e={sp.e} />
      <Card title="Add a course">
        <form action={addCourse} className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="title">Title</label><input id="title" name="title" required className="input" /></div>
          <div><label className="label" htmlFor="technologies">Technologies (comma separated)</label><input id="technologies" name="technologies" className="input" /></div>
          <div><label className="label" htmlFor="duration">Duration (months)</label><input id="duration" name="duration" type="number" step="0.5" min="0.5" required className="input" /></div>
          <div><label className="label" htmlFor="fee">Original fee (Rs.)</label><input id="fee" name="fee" type="number" min="0" required className="input" /></div>
          <div><label className="label" htmlFor="discount">Discount %</label><input id="discount" name="discount" type="number" min="0" max="100" defaultValue={40} className="input" /></div>
          <div><label className="label" htmlFor="description">Description</label><input id="description" name="description" className="input" /></div>
          <button className="btn-gold sm:col-span-2">Add course</button>
        </form>
      </Card>
      <Card title="All courses">
        <table className="w-full min-w-[640px] text-left text-sm"><thead><tr><Th>Course</Th><Th>Duration</Th><Th>Original</Th><Th>Discounted</Th><Th>Status</Th><Th>Delete</Th></tr></thead>
          <tbody>{data?.map((c: any) => <tr key={c.id} className="border-t border-white/10"><td className="py-3">{c.title}</td><td>{months(c.duration_months)}</td><td>{money(c.original_fee)}</td><td className="text-champagne">{money(c.discounted_fee)} <span className="text-xs text-white/45">({c.discount_percent}% off)</span></td>
            <td><form action={toggle}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="active" value={String(c.is_active)} /><button className="btn-ghost !px-3 !py-1">{c.is_active ? "Active · Disable" : "Disabled · Enable"}</button></form></td><td><Del action={remove} id={c.id} msg="Delete this course and its batches?" /></td></tr>)}</tbody></table>
      </Card>
    </DashShell>
  );
}
