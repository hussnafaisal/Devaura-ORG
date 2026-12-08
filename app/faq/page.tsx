import PublicShell from "@/components/layout/PublicShell";
export const metadata = { title: "FAQs", description: "Answers about courses, fees, live classes and certificates." };
const FAQ = [
  ["How are classes taught?", "Through live online classes on Zoom or Google Meet. Join links appear in your student dashboard."],
  ["What levels are available?", "Every course has Basic, Intermediate and Advanced levels."],
  ["What is the discount?", "A flat 40% discount applies to all courses. There are no other fees or discounts."],
  ["Can I pay in parts?", "Yes. Payments can be recorded in full or in parts, and each one gets a receipt."],
  ["How do I enroll?", "Create a student account on the registration page and choose a course and level. You receive an application reference number, and our team will review it."],
  ["How do I get a certificate?", "After you complete the course and the admin approves it, your certificate appears in your dashboard as a PDF with a unique ID."],
  ["How can someone verify my certificate?", "They enter the certificate ID on the Verify certificate page."],
];
export default function Page() {
  return (
    <PublicShell title="Frequently asked questions">
      <div className="space-y-3">{FAQ.map(([q, a]) => <details key={q} className="glass group p-5"><summary className="cursor-pointer list-none font-medium marker:hidden">{q}</summary><p className="mt-3 text-sm text-white/65">{a}</p></details>)}</div>
    </PublicShell>
  );
}
