import Navbar from "./Navbar";
import Footer from "./Footer";
export default function PublicShell({ title, intro, children, narrow = true }: { title: string; intro?: string; children: React.ReactNode; narrow?: boolean }) {
  return (
    <>
      <Navbar />
      <main className={`mx-auto px-4 py-10 sm:px-6 sm:py-14 lg:px-10 ${narrow ? "max-w-4xl" : "max-w-[1600px]"}`}>
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl">{title}</h1>
        {intro && <p className="mt-3 max-w-2xl text-white/60">{intro}</p>}
        <div className="mt-8">{children}</div>
      </main>
      <Footer />
    </>
  );
}
export const Prose = ({ children }: { children: React.ReactNode }) => <div className="glass space-y-4 p-5 text-sm sm:p-8 leading-relaxed text-white/70 [&_h2]:font-display [&_h2]:text-xl [&_h2]:text-ivory [&_h2]:pt-2">{children}</div>;
