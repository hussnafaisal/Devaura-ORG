import nodemailer from "nodemailer";

export type MailResult = { ok: true } | { ok: false; reason: string };

export async function sendMail(o: { to: string; subject: string; html: string; attachments?: { filename: string; content: Buffer }[] }): Promise<MailResult> {
  const host = process.env.SMTP_HOST, user = process.env.SMTP_USER, pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return { ok: false, reason: "Email is not set up yet (SMTP settings are missing in Vercel)." };
  try {
    const port = Number(process.env.SMTP_PORT ?? 465);
    const t = nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
    await t.sendMail({ from: process.env.EMAIL_FROM ?? `DEVAURA CREATIVE <${user}>`, ...o });
    return { ok: true };
  } catch (e: any) {
    return { ok: false, reason: e?.message ?? "Email could not be sent." };
  }
}
