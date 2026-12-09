import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: p } = await sb.from("profiles").select("role").eq("id", user.id).single();
  if (p?.role !== "admin" && p?.role !== "super_admin") redirect("/student");
  return { sb, user: user! };
}
export async function audit(sb: any, actor: string, action: string, entity: string, entityId: string, details: object = {}) {
  await sb.from("audit_logs").insert({ actor_id: actor, action, entity, entity_id: entityId, details });
}
export async function notifyBatch(sb: any, batchId: string | null, title: string, body: string) {
  let ids: string[] = [];
  if (batchId) {
    const { data } = await sb.from("enrollments").select("student_id").eq("batch_id", batchId).in("status", ["fee_pending", "enrolled", "completed"]);
    ids = (data ?? []).map((r: any) => r.student_id);
  } else {
    const { data } = await sb.from("profiles").select("id").eq("role", "student");
    ids = (data ?? []).map((r: any) => r.id);
  }
  if (ids.length) await sb.from("notifications").insert(ids.map((user_id) => ({ user_id, title, body })));
}
