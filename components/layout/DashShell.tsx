import { LogOut } from "lucide-react";
import { Logo } from "./Navbar";
import SideNav from "./SideNav";
import Avatar from "./Avatar";

const NAV = {
  admin: [["Overview", "/admin"], ["Students", "/admin/students"], ["Courses", "/admin/courses"], ["Batches", "/admin/batches"], ["Live classes", "/admin/classes"], ["Attendance", "/admin/attendance"], ["Assignments", "/admin/assignments"], ["Fees & payments", "/admin/payments"], ["Certificates", "/admin/certificates"], ["Announcements", "/admin/announcements"]],
  student: [["Dashboard", "/student"], ["Live classes", "/student/classes"], ["Attendance", "/student/attendance"], ["Assignments", "/student/assignments"], ["Fees & payments", "/student/fees"], ["Certificates", "/student/certificates"], ["Notifications", "/student/notifications"], ["Profile", "/student/profile"]],
};

export default function DashShell({ title, subtitle, role = "student", avatarUrl, userName, children }: { title: string; subtitle: string; role?: "admin" | "student"; avatarUrl?: string | null; userName?: string | null; children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-[1700px] flex-col gap-4 p-3 sm:p-4 lg:flex-row lg:p-6">
      <aside className="glass flex flex-col gap-4 p-4 lg:w-64 lg:shrink-0 lg:gap-8">
        <Logo />
        <SideNav items={NAV[role].map(([label, href]) => ({ label, href }))} />
        <form action="/auth/signout" method="post" className="lg:mt-auto"><button className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/70 hover:bg-white/10"><LogOut size={16} />Log out</button></form>
      </aside>
      <main className="min-w-0 flex-1 space-y-4">
        <header className="glass flex items-center justify-between gap-4 px-4 py-4 sm:px-6 sm:py-5"><div className="min-w-0"><h1 className="font-display text-xl sm:text-2xl">{title}</h1><p className="text-sm text-white/55">{subtitle}</p></div>{userName && <a href={role === "student" ? "/student/profile" : undefined} aria-label="Profile"><Avatar url={avatarUrl} name={userName} size={44} /></a>}</header>
        {children}
      </main>
    </div>
  );
}
export const Stat = ({ label, value }: { label: string; value: string | number }) => (
  <div className="glass min-w-0 p-4 sm:p-5"><p className="text-xs text-white/55">{label}</p><p className="mt-2 break-words font-display text-xl text-champagne sm:text-2xl xl:text-3xl">{value}</p></div>
);
export const Card = ({ title, children }: { title?: string; children: React.ReactNode }) => (
  <section className="glass overflow-x-auto p-4 sm:p-6">{title && <h2 className="mb-4 font-display text-xl">{title}</h2>}{children}</section>
);
export const Empty = ({ children }: { children: React.ReactNode }) => <p className="text-sm text-white/55">{children}</p>;
export const Th = ({ children }: { children: React.ReactNode }) => <th className="pb-2 pr-4 font-medium text-white/50">{children}</th>;

export const Notice = ({ m, e }: { m?: string; e?: string }) => (m || e) ? (
  <p role={e ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm ${e ? "border-red-400/30 bg-red-500/10 text-red-200" : "border-gold/30 bg-gold/10 text-champagne"}`}>{e ?? m}</p>
) : null;
