"use client";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { clearOfflineData } from "@/lib/offline-store";

export default function SignOutButton() {
  const router = useRouter();

  async function onClick() {
    try {
      await clearOfflineData();
    } catch (e) {
      console.error("failed to clear offline data", e);
    }
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/login");
          router.refresh();
        },
      },
    });
  }

  return <button onClick={onClick}>Sign out</button>;
}