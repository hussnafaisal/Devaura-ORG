import type { MetadataRoute } from "next";
import { getCourses } from "@/lib/courses";
export const base = () => process.env.NEXT_PUBLIC_SITE_URL ?? process.env.URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const b = base(); const courses = await getCourses();
  const pages = ["", "/courses", "/fees", "/about", "/faq", "/contact", "/verify", "/privacy", "/terms", "/register", "/login"];
  return [...pages.map((p) => ({ url: b + p })), ...courses.map((c) => ({ url: `${b}/courses/${c.slug}` }))];
}
