"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; message?: string };

const loginSchema = z.object({ email: z.string().email("Enter a valid email."), password: z.string().min(6, "Password must be at least 6 characters.") });

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const sb = await createClient();
  const { data, error } = await sb.auth.signInWithPassword(parsed.data);
  if (error || !data.user) return { error: error?.message === "Email not confirmed" ? "Please confirm your email first." : error?.message?.includes("Invalid login") ? "Email or password is incorrect." : (error?.message ?? "Login failed.") };
  const { data: p } = await sb.from("profiles").select("role").eq("id", data.user.id).single();
  redirect(p?.role === "admin" || p?.role === "super_admin" ? "/admin" : "/student");
}

const registerSchema = z.object({
  full_name: z.string().trim().min(3, "Enter your full name."),
  father_name: z.string().trim().min(3, "Enter your father's name."),
  email: z.string().email("Enter a valid email."),
  phone: z.string().trim().min(10, "Enter a valid phone number."),
  whatsapp: z.string().trim().min(10, "Enter a valid WhatsApp number."),
  city: z.string().trim().min(2, "Enter your city."),
  education: z.string().trim().min(2, "Enter your education."),
  course: z.string().min(1, "Choose a course."),
  level: z.enum(["basic", "intermediate", "advanced"]),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { course, level, password, ...profile } = parsed.data;
  const sb = await createClient();
  const { data, error } = await sb.auth.signUp({ email: profile.email, password, options: { data: profile } });
  if (error) return { error: error.message };
  if (!data.session || !data.user) return { message: "Account created. Confirm your email, log in, then apply for your course from the dashboard." };
  const { data: c } = await sb.from("courses").select("id").eq("slug", course).single();
  if (c) await sb.from("enrollments").insert({ student_id: data.user.id, course_id: c.id, level });
  redirect("/student");
}
