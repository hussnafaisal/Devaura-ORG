import { createClient } from "@/lib/supabase/server";

export type Course = { slug: string; title: string; technologies: string[]; duration_months: number; original_fee: number; discounted_fee: number };

// Used only until Supabase is connected. Values are the official fee structure (flat 40%).
const FALLBACK: Course[] = [
  { slug: "web-design", title: "Web Design", technologies: ["HTML5", "CSS3", "JavaScript"], duration_months: 2, original_fee: 10000, discounted_fee: 6000 },
  { slug: "frontend-development", title: "Complete Frontend Development", technologies: ["HTML", "CSS", "JavaScript", "React.js"], duration_months: 3, original_fee: 15000, discounted_fee: 9000 },
  { slug: "full-stack-development", title: "Complete Full-Stack Development", technologies: ["React.js", "Next.js", "Node.js", "MongoDB"], duration_months: 4, original_fee: 25000, discounted_fee: 15000 },
  { slug: "ui-ux-design", title: "UI/UX Design", technologies: ["Figma", "Prototyping", "Design Systems"], duration_months: 1.5, original_fee: 8000, discounted_fee: 4800 },
  { slug: "ai-skills", title: "AI Skills", technologies: ["AI Tools", "Prompt Engineering", "Automation"], duration_months: 1, original_fee: 6000, discounted_fee: 3600 },
];

export async function getCourses(): Promise<Course[]> {
  try {
    const sb = await createClient();
    const { data } = await sb.from("courses").select("slug,title,technologies,duration_months,original_fee,discounted_fee").eq("is_active", true).order("original_fee");
    if (data?.length) return data as Course[];
  } catch {}
  return FALLBACK;
}
export const money = (n: number) => "Rs. " + n.toLocaleString("en-US");
export const months = (n: number) => `${n} ${n === 1 ? "Month" : "Months"}`;
