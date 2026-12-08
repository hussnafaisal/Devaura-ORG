import PublicShell, { Prose } from "@/components/layout/PublicShell";
export const metadata = { title: "Privacy policy" };
export default function Page() {
  return (
    <PublicShell title="Privacy policy" intro="How DEVAURA CREATIVE handles your information.">
      <Prose>
        <h2>What we collect</h2><p>When you register we collect your name, father's name, email, phone and WhatsApp numbers, city and education. We also store your course applications, class attendance, assignment submissions, payments and certificates.</p>
        <h2>How we use it</h2><p>To manage your admission, schedule classes, track progress, record fees, issue certificates and send you notifications about your course. We do not sell your personal information.</p>
        <h2>Who can see it</h2><p>Your private records are visible only to you and to the academy's authorised staff. A certificate's name, course, level and issue date can be seen by anyone who has its certificate ID, so that it can be verified.</p>
        <h2>Storage and security</h2><p>Data is stored with Supabase and protected by authentication and row-level access rules. Uploaded assignment files are stored privately.</p>
        <h2>Your choices</h2><p>You can ask us to correct or delete your information by contacting the academy.</p>
        <p className="text-white/45">This policy is a starting template. DEVAURA CREATIVE should review it and adjust it to its own practices before relying on it.</p>
      </Prose>
    </PublicShell>
  );
}
