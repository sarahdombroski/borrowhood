import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";
import Link from "next/link";
import { BookOpen, Boxes, Home, Settings, Users } from "lucide-react";
import Image from "next/image";
import SignOutButton from "../components/SignOutButton";
import { NotificationInbox } from "../components/NotificationInbox";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
    const user = await getCurrentUser();
    if (!user) redirect("/login");
    return (
        <div className="flex min-h-screen flex-col">
            <header className="border-b border-[var(--primary-color)]/10 bg-[var(--background)]">
                <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-4 sm:px-8 lg:flex-row items-center lg:justify-between">
                    <Link href="/dashboard" className="flex w-fit items-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary-color)]">
                        <Image src="/borrowhood.png" alt="Borrowhood" width={160} height={64} className="h-25 w-auto object-contain" />
                    </Link>
                    <nav aria-label="Main navigation" className="flex gap-1 overflow-x-auto pb-1 text-sm font-semibold text-[var(--foreground)] sm:gap-2 lg:pb-0">
                        <Link href="/dashboard" className="flex shrink-0 items-center gap-2 rounded-full bg-[var(--primary-color)] px-4 py-2 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"><Home size={16} aria-hidden="true" /> Home</Link>
                        <Link href="/groups" className="flex shrink-0 items-center gap-2 rounded-full px-4 py-2 transition hover:bg-[var(--primary-color)]/10 hover:text-[var(--primary-color)]"><Users size={16} aria-hidden="true" /> Groups</Link>
                        <Link href="/items" className="flex shrink-0 items-center gap-2 rounded-full px-4 py-2 transition hover:bg-[var(--primary-color)]/10 hover:text-[var(--primary-color)]"><Boxes size={16} aria-hidden="true" /> Items</Link>
                        <Link href="/reservations" className="flex shrink-0 items-center gap-2 rounded-full px-4 py-2 transition hover:bg-[var(--primary-color)]/10 hover:text-[var(--primary-color)]"><BookOpen size={16} aria-hidden="true" /> Reservations</Link>
                    </nav>
                    <Link href="/settings" aria-label="Open settings" className="hidden rounded-full p-2 text-[var(--foreground)] transition hover:bg-[var(--primary-color)]/10 hover:text-[var(--primary-color)] lg:block"><Settings size={19} aria-hidden="true" /></Link>
                </div>
            </header>
            <main className="flex-1">
                {children}
                <NotificationInbox />
            </main>
            <footer className="mt-16 border-t border-[var(--primary-color)]/10 bg-[var(--background)] px-5 py-8 sm:px-8">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-[var(--foreground)] sm:flex-row">
                    <p>© Borrowhood 2026 · Made for sharing locally</p>
                    <nav aria-label="Account navigation" className="flex items-center gap-4">
                        <Link className="transition hover:text-[var(--primary-color)]" href="/settings">Settings</Link>
                        <SignOutButton />
                    </nav>
                </div>
            </footer>
        </div>
    )
}
