import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";
import Link from "next/link";
import SignOutButton from "../components/SignOutButton";
import { NotificationInbox } from "../components/NotificationInbox";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
    const user = await getCurrentUser();
    if (!user) redirect("/login");
    return (
        <div className="min-h-screen flex flex-col">
            <header>
                <div className="flex flex-row items-center justify-around">
                    <Link href="/dashboard">
                        <img src="/borrowhood.png" alt="borrowhood logo" className="max-w-xs" />
                    </Link>
                </div>
                <nav className="flex flex-row items-center justify-between m-3">
                    <Link href="/dashboard">Home</Link>
                    <Link href="/groups">Groups</Link>
                    <Link href="/items">Items</Link>
                    <Link href="/reservations">Reservations</Link>
                </nav>
            </header>
            <main className="flex-1">
                {children}
                <NotificationInbox />
            </main>
            <footer className="border-t px-4 py-5 my-5">
                <div className="mx-auto flex max-w-5xl items-center justify-around gap-3 px-5 text-sm sm:flex-row">
                    <p>© Borrowhood 2026</p>
                    <nav aria-label="Account navigation" className="flex flex-col items-center gap-2">
                        <Link href="/settings">Settings</Link>
                        <SignOutButton />
                    </nav>
                </div>
            </footer>
        </div>
    )
}
