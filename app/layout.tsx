import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "DEVAURA CREATIVE | Online Web & IT Training Academy", template: "%s | DEVAURA CREATIVE" },
  description: "Live online courses in web design, frontend, full-stack, UI/UX and AI skills. Learn Today. Lead Tomorrow.",
  openGraph: { title: "DEVAURA CREATIVE", description: "Learn Today. Lead Tomorrow.", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
