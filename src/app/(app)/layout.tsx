import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";
import Link from "next/link";
import SignOutButton from "../components/SignOutButton";
import { NotificationInbox } from "../components/NotificationInbox";
import ToastProvider from "../components/ToastProvider";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
    const user = await getCurrentUser();
    if (!user) redirect("/login");
    return (
        <div>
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
                <SignOutButton />
            </nav>
            <main>
                <ToastProvider />
                {children}
                <NotificationInbox />
            </main>
        </div>
    )
}