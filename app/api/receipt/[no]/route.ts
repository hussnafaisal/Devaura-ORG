import { createClient } from "@/lib/supabase/server";
import { buildReceipt } from "@/lib/receipt";

export async function GET(_: Request, { params }: { params: Promise<{ no: string }> }) {
  const { no } = await params;
  const sb = await createClient(); // RLS: only the owner or admin can read
  const r = await buildReceipt(sb, no);
  if (!r) return new Response("Receipt not found", { status: 404 });
  return new Response(r.bytes as unknown as BodyInit, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${no}.pdf"`, "Cache-Control": "private, no-store" } });
}
