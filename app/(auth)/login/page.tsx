import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import { AuthForm, Field } from "@/components/layout/AuthForm";
import { login } from "../actions";

export const metadata = { title: "Log in" };
export default function LoginPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto grid max-w-md px-4 py-16">
        <div className="glass-strong p-8">
          <h1 className="font-display text-3xl">Welcome back</h1>
          <p className="mb-6 mt-1 text-sm text-white/55">Log in to your student or admin account.</p>
          <AuthForm action={login} cta="Log in">
            <Field name="email" label="Email" type="email" autoComplete="email" />
            <Field name="password" label="Password" type="password" autoComplete="current-password" />
          </AuthForm>
          <p className="mt-5 text-center text-sm text-white/55">New here? <Link href="/register" className="text-champagne hover:underline">Create an account</Link></p>
        </div>
      </main>
    </>
  );
}
