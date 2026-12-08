import PublicShell, { Prose } from "@/components/layout/PublicShell";
export const metadata = { title: "About us", description: "DEVAURA CREATIVE is an online web and IT training academy." };
export default function Page() {
  return (
    <PublicShell title="About DEVAURA CREATIVE" intro="Learn Today. Lead Tomorrow.">
      <Prose>
        <p>DEVAURA CREATIVE is an online web and IT training academy. We teach web design, frontend and full-stack development, UI/UX design and AI skills through live online classes and hands-on projects.</p>
        <p>DEVAURA CREATIVE is led by its CEO, Hussna Faisal.</p>
        <h2>How learning works</h2>
        <p>Register, choose a course and level, and our team reviews your application. Once approved you are placed in a batch and receive your live class schedule, assignments and attendance record in your student dashboard.</p>
        <h2>What you get</h2>
        <p>Practical learning, flexible timings, expert instructors and a verified certificate with a unique ID that anyone can check on our website.</p>
      </Prose>
    </PublicShell>
  );
}
