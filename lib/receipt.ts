import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { sendMail, type MailResult } from "@/lib/mail";

const ascii = (s: string) => (s ?? "").replace(/[^\x20-\x7E]/g, "?");
const rs = (n: number) => "Rs. " + n.toLocaleString("en-US");
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

export async function buildReceipt(sb: any, receiptNo: string) {
  const { data: p } = await sb.from("payments").select("amount,method,reference,paid_at,receipt_no,enrollment_id,enrollments(ref_no,level,profiles(full_name,email),courses(title))").eq("receipt_no", receiptNo).maybeSingle();
  if (!p) return null;
  const { data: b } = await sb.from("enrollment_balances").select("total_fee,paid,outstanding").eq("enrollment_id", p.enrollment_id).single();
  const e: any = p.enrollments;
  const pdf = await PDFDocument.create(); const page = pdf.addPage([595, 842]);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold), reg = await pdf.embedFont(StandardFonts.Helvetica);
  const GOLD = rgb(0.839, 0.659, 0.31), INK = rgb(0.043, 0.043, 0.051), GREY = rgb(0.45, 0.45, 0.45);
  page.drawRectangle({ x: 0, y: 742, width: 595, height: 100, color: INK });
  page.drawText("DEVAURA CREATIVE", { x: 40, y: 790, size: 22, font: bold, color: GOLD });
  page.drawText("Payment receipt", { x: 40, y: 764, size: 12, font: reg, color: rgb(1, 1, 1) });
  const rows: [string, string][] = [["Receipt no.", p.receipt_no], ["Date", new Date(p.paid_at).toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "long", year: "numeric" })],
    ["Student", e?.profiles?.full_name ?? ""], ["Application ref.", e?.ref_no ?? ""], ["Course", `${e?.courses?.title ?? ""} (${e?.level ?? ""})`], ["Payment method", p.method ?? "-"], ["Reference", p.reference || "-"]];
  let y = 690;
  for (const [k, v] of rows) { page.drawText(k, { x: 40, y, size: 11, font: reg, color: GREY }); page.drawText(ascii(v), { x: 200, y, size: 12, font: bold, color: INK }); y -= 30; }
  page.drawLine({ start: { x: 40, y: y + 10 }, end: { x: 555, y: y + 10 }, thickness: 0.8, color: GOLD }); y -= 20;
  page.drawText("Amount received", { x: 40, y, size: 13, font: reg, color: INK }); page.drawText(rs(p.amount), { x: 200, y: y - 2, size: 22, font: bold, color: INK }); y -= 50;
  if (b) for (const [k, v] of [["Total fee (after discount)", rs(b.total_fee)], ["Paid to date", rs(b.paid)], ["Outstanding balance", rs(b.outstanding)]] as [string, string][]) { page.drawText(k, { x: 40, y, size: 11, font: reg, color: GREY }); page.drawText(v, { x: 200, y, size: 12, font: bold, color: INK }); y -= 26; }
  if (b && b.outstanding === 0) page.drawText("PAID IN FULL", { x: 40, y: y - 10, size: 16, font: bold, color: GOLD });
  page.drawText("This is a computer-generated receipt. Learn Today. Lead Tomorrow.", { x: 40, y: 50, size: 9, font: reg, color: GREY });
  return { bytes: await pdf.save(), payment: p, balance: b, email: e?.profiles?.email as string | undefined, name: (e?.profiles?.full_name ?? "Student") as string, course: (e?.courses?.title ?? "") as string };
}

export async function emailReceipt(sb: any, receiptNo: string): Promise<MailResult> {
  const r = await buildReceipt(sb, receiptNo);
  if (!r) return { ok: false, reason: "Receipt not found." };
  if (!r.email) return { ok: false, reason: "This student has no email address." };
  const site = process.env.NEXT_PUBLIC_SITE_URL ? `<p>You can also download it any time from your student portal: ${esc(process.env.NEXT_PUBLIC_SITE_URL)}/student/fees</p>` : "<p>You can also download it any time from your student portal (Fees &amp; payments).</p>";
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px"><h2 style="color:#0B0B0D">DEVAURA <span style="color:#D6A84F">CREATIVE</span></h2>
    <p>Dear ${esc(r.name)},</p><p>We have received your payment of <b>${rs(r.payment.amount)}</b> for <b>${esc(r.course)}</b>.</p>
    <p>Receipt no: <b>${esc(receiptNo)}</b><br/>${r.balance ? `Outstanding balance: <b>${rs(r.balance.outstanding)}</b>` : ""}</p>
    <p>Your payment slip is attached as a PDF.</p>${site}<p>Learn Today. Lead Tomorrow.</p></div>`;
  return sendMail({ to: r.email, subject: `Payment receipt ${receiptNo} - DEVAURA CREATIVE`, html, attachments: [{ filename: `${receiptNo}.pdf`, content: Buffer.from(r.bytes) }] });
}
