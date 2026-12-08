import PublicShell, { Prose } from "@/components/layout/PublicShell";
export const metadata = { title: "Terms and conditions" };
export default function Page() {
  return (
    <PublicShell title="Terms and conditions">
      <Prose>
        <h2>Enrollment</h2><p>Submitting the registration form is an application. Admission is confirmed only after review and approval by the academy.</p>
        <h2>Fees</h2><p>Course fees are those shown on the Fee structure page, with a flat 40% discount. Payments may be made in full or in parts, and each payment is recorded with a receipt.</p>
        <h2>Live classes</h2><p>Meeting links are private to the enrolled batch. Please do not share them with others.</p>
        <h2>Certificates</h2><p>Certificates are issued after the academy confirms that you completed the course. Each has a unique ID that can be verified on this website.</p>
        <h2>Conduct</h2><p>Students are expected to behave respectfully in classes and to submit their own work.</p>
        <p className="text-white/45">These terms are a starting template. DEVAURA CREATIVE should add its own refund, attendance and conduct policies and have them reviewed before relying on them.</p>
      </Prose>
    </PublicShell>
  );
}
