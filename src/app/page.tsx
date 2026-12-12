import { getCurrentUser } from '@/lib/session';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import Image from 'next/image';

export default async function Home() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <main className="flex min-h-[calc(100vh-2rem)] items-center justify-center px-5 py-10 sm:px-8">
      <div className="w-full max-w-2xl text-center">
        <div className="relative overflow-hidden rounded-[2rem] bg-[var(--primary-color)] px-6 py-12 text-white shadow-xl shadow-[var(--primary-color)]/15 sm:px-12 sm:py-16">
          <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-white/10" />
          <div className="absolute -bottom-28 -left-20 h-64 w-64 rounded-full border-[22px] border-white/5" />
          <div className="relative"><Image src="/borrowhood.png" alt="Borrowhood" width={288} height={144} className="mx-auto h-28 w-auto object-contain sm:h-36" /><p className="mt-7 text-sm font-semibold uppercase tracking-[0.2em] text-white/70">Lend a hand. Borrow what you need.</p><h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">Your neighborhood lending library</h1><p className="mx-auto mt-4 max-w-md leading-7 text-white/80">Share useful things with people you know and make borrowing feel a little more local.</p><div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Link href="/login" className="rounded-full bg-white px-6 py-3 font-bold text-[var(--primary-color)] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">Sign in</Link><Link href="/signup" className="rounded-full border border-white/35 bg-white/10 px-6 py-3 font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/20">Create an account</Link></div></div>
        </div>
      </div>
    </main>
  );
}
