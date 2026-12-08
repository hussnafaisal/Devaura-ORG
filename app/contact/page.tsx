import Link from "next/link";
import { Mail, MessageCircle, UserRound } from "lucide-react";
import PublicShell from "@/components/layout/PublicShell";
export const metadata = { title: "Contact", description: "Contact DEVAURA CREATIVE by WhatsApp or email." };

export default function Page() {
  const wa = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "923080228992").replace(/\D/g, "");
  const mail = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hussnafaisal234@gmail.com";
  const text = encodeURIComponent("Assalam o Alaikum, I have a question about DEVAURA CREATIVE courses.");
  return (
    <PublicShell narrow={false} title="Contact us" intro="Questions about a course, fees or your application? Reach out and we will reply.">
      <div className="grid gap-4 md:grid-cols-3">
        <a href={`https://wa.me/${wa}?text=${text}`} target="_blank" rel="noopener noreferrer" className="glass block p-6 transition hover:border-gold/50">
          <MessageCircle className="text-gold" /><h2 className="mt-4 font-display text-xl">WhatsApp</h2><p className="mt-1 text-white/70">0308 0228992</p><p className="mt-3 text-sm text-champagne">Chat now</p>
        </a>
        <a href={`mailto:${mail}`} className="glass block break-words p-6 transition hover:border-gold/50">
          <Mail className="text-gold" /><h2 className="mt-4 font-display text-xl">Email</h2><p className="mt-1 break-all text-white/70">{mail}</p><p className="mt-3 text-sm text-champagne">Send an email</p>
        </a>
        <div className="glass p-6"><UserRound className="text-gold" /><h2 className="mt-4 font-display text-xl">CEO</h2><p className="mt-1 text-white/70">Hussna Faisal</p><p className="mt-3 text-sm text-white/50">DEVAURA CREATIVE</p></div>
      </div>
      <p className="mt-8 text-sm text-white/55">Ready to start? <Link href="/register" className="text-champagne underline">Create your student account</Link>.</p>
    </PublicShell>
  );
}
