import Link from "next/link";
import { Atom, BadgeCheck, CalendarClock, Code2, Layers, PenTool, Sparkles, Video } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { getCourses, money, months } from "@/lib/courses";

export const revalidate = 300;
const ICONS: Record<string, typeof Code2> = { "web-design": Code2, "frontend-development": Atom, "full-stack-development": Layers, "ui-ux-design": PenTool, "ai-skills": Sparkles };

export default async function Home() {
  const courses = await getCourses();
  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-[1600px] items-center gap-12 px-4 sm:px-6 lg:px-10 pb-10 pt-16 md:grid-cols-[1.15fr_.85fr] md:pt-24">
          <div className="rise">
            <p className="glass mb-6 inline-flex items-center gap-2 px-4 py-1.5 text-sm text-champagne"><Video size={15} /> Live online classes</p>
            <h1 className="font-display text-4xl font-semibold leading-[1.1] sm:text-5xl lg:text-6xl xl:text-7xl">
              Learn. Build. Grow<span className="text-gold">.</span><br />With DEVAURA CREATIVE
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/65">Expert-led live classes and hands-on projects in web design, development, UI/UX and AI skills. Flat 40% off every course.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="btn-gold">Enroll now</Link>
              <Link href="/#courses" className="btn-ghost">Explore courses</Link>
            </div>
          </div>
          <div className="rise glass-strong p-6" style={{ animationDelay: ".15s" }}>
            <div className="flex items-center justify-between text-sm text-white/60"><span>Next live class</span><CalendarClock size={16} className="text-gold" /></div>
            <h3 className="mt-3 font-display text-2xl">React Components &amp; Hooks</h3>
            <p className="mt-1 text-sm text-white/55">Tomorrow, 7:00 PM · Complete Frontend</p>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full w-3/4 rounded-full bg-gradient-to-r from-gold to-champagne" /></div>
            <p className="mt-2 text-xs text-white/50">Course progress 75%</p>
            <div className="mt-6 grid grid-cols-3 gap-3 text-center text-xs text-white/60">
              {["Live classes", "Expert mentors", "Certificates"].map((t) => <div key={t} className="rounded-xl bg-white/5 px-2 py-3">{t}</div>)}
            </div>
          </div>
        </section>

        {/* Courses */}
        <section id="courses" className="mx-auto max-w-[1600px] scroll-mt-24 px-4 sm:px-6 lg:px-10 py-16">
          <h2 className="font-display text-3xl md:text-4xl">Our courses</h2>
          <p className="mt-2 text-white/60">Every course comes in Basic, Intermediate and Advanced levels.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {courses.map((c) => {
              const Icon = ICONS[c.slug] ?? Code2;
              return (
                <article key={c.slug} className="glass flex flex-col p-6 transition hover:border-gold/50">
                  <Icon className="text-gold" size={28} />
                  <h3 className="mt-4 font-display text-xl">{c.title}</h3>
                  <p className="mt-1 text-sm text-white/55">{c.technologies.join(", ")}</p>
                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="text-2xl font-semibold text-champagne">{money(c.discounted_fee)}</span>
                    <span className="text-sm text-white/40 line-through">{money(c.original_fee)}</span>
                  </div>
                  <p className="text-xs text-white/50">{months(c.duration_months)}</p>
                  <Link href={`/register?course=${c.slug}`} className="btn-gold mt-5 w-full">Enroll in this course</Link>
                </article>
              );
            })}
          </div>
        </section>

        {/* Fees + Why */}
        <section id="fees" className="mx-auto grid max-w-[1600px] scroll-mt-24 gap-6 px-4 sm:px-6 lg:px-10 py-8 lg:grid-cols-[1.3fr_.7fr]">
          <div className="glass overflow-x-auto p-6">
            <h2 className="font-display text-2xl">Fee structure <span className="ml-2 rounded-full bg-gold px-3 py-1 align-middle font-sans text-xs font-semibold text-ink">40% off all courses</span></h2>
            <table className="mt-5 w-full min-w-[460px] text-left text-sm">
              <thead className="text-white/50"><tr><th className="pb-3 font-medium">Course</th><th className="pb-3 font-medium">Duration</th><th className="pb-3 font-medium">Original</th><th className="pb-3 font-medium">After discount</th></tr></thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c.slug} className="border-t border-white/10">
                    <td className="py-3">{c.title}</td><td>{months(c.duration_months)}</td>
                    <td className="text-white/45 line-through">{money(c.original_fee)}</td>
                    <td className="font-semibold text-champagne">{money(c.discounted_fee)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div id="why" className="glass-strong scroll-mt-24 p-6">
            <h2 className="font-display text-2xl">Why DEVAURA CREATIVE</h2>
            <ul className="mt-5 space-y-3 text-sm text-white/75">
              {["100% practical learning", "Flexible timings", "Expert instructors", "Verified certificates", "Affordable fees, pay in installments"].map((t) => (
                <li key={t} className="flex items-center gap-2.5"><BadgeCheck size={18} className="shrink-0 text-gold" />{t}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto mt-16 max-w-4xl px-4 sm:px-6">
          <div className="glass-strong p-6 text-center sm:p-10">
            <h2 className="font-display text-2xl sm:text-3xl">Start your first class this month</h2>
            <p className="mx-auto mt-3 max-w-lg text-white/60">Create your account, choose a course and level, and our team will confirm your batch.</p>
            <Link href="/register" className="btn-gold mt-6">Create student account</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
