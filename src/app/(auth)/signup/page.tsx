"use client";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import Image from "next/image";
import Link from "next/link";

export default function Signup() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const { error } = await authClient.signUp.email({
      name: String(form.get("name")),
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (error) {
      const message = error.message ?? "Sign up failed";
      setError(message);
      toast.error(message);
      return;
    }
    toast.success("Account created successfully");
    router.push("/dashboard");
  }

  return (
    <div className="flex min-h-[calc(100vh-2rem)] items-center justify-center px-5 py-10 sm:px-8">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center"><Image src="/borrowhood.png" alt="Borrowhood" width={192} height={96} className="mx-auto h-24 w-auto object-contain" /><p className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--secondary-color)]">Join the neighborhood</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--ink-color)]">Create your account</h1></div>
      <form onSubmit={onSubmit} className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-6 shadow-xl shadow-[var(--primary-color)]/10 sm:p-8">
        <p className="mb-5 text-sm text-[var(--foreground)]">Enter your information to start lending and borrowing.</p>
        <div className="flex flex-col gap-4"><input className="w-full rounded-xl border border-[var(--primary-color)]/20 bg-white px-4 py-3 outline-none transition focus:border-[var(--primary-color)] focus:ring-2 focus:ring-[var(--blue-color)]" name="name" placeholder="Name" required />
        <input className="w-full rounded-xl border border-[var(--primary-color)]/20 bg-white px-4 py-3 outline-none transition focus:border-[var(--primary-color)] focus:ring-2 focus:ring-[var(--blue-color)]" name="email" type="email" placeholder="Email" required />
        <input className="w-full rounded-xl border border-[var(--primary-color)]/20 bg-white px-4 py-3 outline-none transition focus:border-[var(--primary-color)] focus:ring-2 focus:ring-[var(--blue-color)]" name="password" type="password" placeholder="Password" required />
        <button className="mt-2 rounded-full bg-[var(--primary-color)] px-5 py-3 font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[var(--secondary-color)] hover:shadow-md" type="submit">Sign up</button></div>
        {error &&
          <p className="mt-4 rounded-xl bg-[var(--primary-color)]/10 px-4 py-3 text-sm font-semibold text-[var(--primary-color)]" role="alert">{error}</p>
        }
      </form>
      <p className="mt-5 text-center text-sm text-[var(--foreground)]">Already have an account? <Link href="/login" className="font-bold text-[var(--primary-color)] hover:underline">Log in</Link></p>
      </div>
    </div>
  );
}
