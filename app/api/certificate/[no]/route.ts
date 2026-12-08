import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { createClient } from "@/lib/supabase/server";

const ascii = (s: string) => (s ?? "").replace(/[^\x20-\x7E]/g, "?");
const GOLD = rgb(0.839, 0.659, 0.31), INK = rgb(0.043, 0.043, 0.051), GREY = rgb(0.45, 0.45, 0.45);

export async function GET(req: Request, { params }: { params: Promise<{ no: string }> }) {
  const { no } = await params;
  const sb = await createClient(); // RLS: only the owner or staff can read
  const { data: c } = await sb.from("certificates").select("certificate_no,issued_at,enrollments(level,profiles(full_name),courses(title))").eq("certificate_no", no).maybeSingle();
  if (!c) return new Response("Certificate not found", { status: 404 });
  const e: any = c.enrollments;
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([842, 595]);
  const serif = await pdf.embedFont(StandardFonts.TimesRoman), bold = await pdf.embedFont(StandardFonts.TimesRomanBold), ital = await pdf.embedFont(StandardFonts.TimesRomanItalic), sans = await pdf.embedFont(StandardFonts.Helvetica);
  const mid = (t: string, y: number, size: number, f = serif, color = INK) => page.drawText(ascii(t), { x: (842 - f.widthOfTextAtSize(ascii(t), size)) / 2, y, size, font: f, color });

  page.drawRectangle({ x: 0, y: 0, width: 842, height: 595, color: rgb(0.973, 0.961, 0.937) });
  page.drawRectangle({ x: 24, y: 24, width: 794, height: 547, borderColor: GOLD, borderWidth: 3 });
  page.drawRectangle({ x: 34, y: 34, width: 774, height: 527, borderColor: GOLD, borderWidth: 0.8 });
  page.drawCircle({ x: 421, y: 505, size: 24, color: INK });
  page.drawText("D", { x: 421 - bold.widthOfTextAtSize("D", 26) / 2, y: 496, size: 26, font: bold, color: GOLD });
  mid("DEVAURA CREATIVE", 452, 20, bold);
  mid("CERTIFICATE OF COMPLETION", 405, 32, bold, GOLD);
  mid("This is to certify that", 362, 15, ital, GREY);
  mid(e?.profiles?.full_name ?? "", 315, 38, bold);
  mid("has successfully completed the course", 275, 15, ital, GREY);
  mid(e?.courses?.title ?? "", 238, 26, bold);
  mid(`Level: ${String(e?.level ?? "").replace(/^./, (x) => x.toUpperCase())}`, 208, 15);
  mid(`Completion date: ${new Date(c.issued_at).toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "long", year: "numeric" })}`, 186, 13, serif, GREY);
  page.drawLine({ start: { x: 110, y: 112 }, end: { x: 300, y: 112 }, thickness: 0.8, color: INK });
  page.drawText("Hussna Faisal, CEO", { x: 128, y: 96, size: 12, font: bold, color: INK });
  page.drawText("Authorized Signature", { x: 138, y: 80, size: 10, font: serif, color: GREY });
  page.drawText(`Certificate ID: ${c.certificate_no}`, { x: 540, y: 112, size: 11, font: sans, color: INK });
  page.drawText(`Verify at ${new URL(req.url).origin}/verify`, { x: 540, y: 96, size: 9, font: sans, color: GREY });
  mid("Learn Today. Lead Tomorrow.", 60, 11, ital, GOLD);

  const bytes = await pdf.save();
  return new Response(bytes as unknown as BodyInit, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${c.certificate_no}.pdf"`, "Cache-Control": "private, no-store" } });
}
