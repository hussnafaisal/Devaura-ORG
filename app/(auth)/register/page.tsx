import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import { AuthForm, Field } from "@/components/layout/AuthForm";
import { getCourses } from "@/lib/courses";
import { register } from "../actions";

export const metadata = { title: "Student registration" };
export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const { course } = await searchParams;
  const courses = await getCourses();
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-12">
        <div className="glass-strong p-8">
          <h1 className="font-display text-3xl">Student registration</h1>
          <p className="mb-6 mt-1 text-sm text-white/55">You will get an application reference number after you submit.</p>
          <AuthForm action={register} cta="Submit application">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="full_name" label="Full name" autoComplete="name" />
              <Field name="father_name" label="Father's name" />
              <Field name="email" label="Email" type="email" autoComplete="email" />
              <Field name="city" label="City" />
              <Field name="phone" label="Phone number" type="tel" autoComplete="tel" />
              <Field name="whatsapp" label="WhatsApp number" type="tel" />
              <Field name="education" label="Education" />
              <Field name="password" label="Password" type="password" autoComplete="new-password" />
              <div><label htmlFor="course" className="label">Course</label>
                <select id="course" name="course" required defaultValue={course ?? ""} className="input">
                  <option value="" disabled>Select a course</option>
                  {courses.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
                </select></div>
              <div><label htmlFor="level" className="label">Learning level</label>
                <select id="level" name="level" required defaultValue="basic" className="input">
                  <option value="basic">Basic</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
                </select></div>
            </div>
          </AuthForm>
          <p className="mt-5 text-center text-sm text-white/55">Already registered? <Link href="/login" className="text-champagne hover:underline">Log in</Link></p>
        </div>
      </main>
    </>
  );
}
