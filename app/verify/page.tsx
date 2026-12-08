import Navbar from "@/components/layout/Navbar";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Verify certificate" };
export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  let result: { student_name: string; course_title: string; level: string; issued_at: string }[] | null = null;
  if (id) { const sb = await createClient(); result = (await sb.rpc("verify_certificate", { p_no: id })).data; }
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-lg px-4 py-16">
        <div className="glass-strong p-8">
          <h1 className="font-display text-3xl">Verify a certificate</h1>
          <form className="mt-6 flex gap-2"><input name="id" defaultValue={id} placeholder="DAC-CERT-XXXXXXXX" className="input" aria-label="Certificate ID" /><button className="btn-gold">Verify</button></form>
          {id && (result?.length ? (
            <div className="mt-6 rounded-xl border border-gold/30 bg-gold/10 p-4 text-sm">
              <p className="font-semibold text-champagne">Valid certificate</p>
              <p className="mt-2">{result[0].student_name} completed {result[0].course_title} ({result[0].level}) on {new Date(result[0].issued_at).toLocaleDateString("en-GB")}.</p>
            </div>
          ) : <p role="alert" className="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">No certificate found with this ID. Check the ID and try again.</p>)}
        </div>
      </main>
    </>
  );
}
