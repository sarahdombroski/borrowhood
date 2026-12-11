import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { RegisterSW } from "./components/RegisterSW";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Neighborhood Lending Library",
  description: "An application for lending and borrowing things from people you know",
  icons: {
    apple: "/180bhicon.png"
  },
  appleWebApp: {
    capable: true,
    title: "Borrowhood",
    statusBarStyle: "default"
  }
};

export const viewport: Viewport = {
  themeColor: "#746D75",
  viewportFit: "cover"
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <RegisterSW />
        <Link href="/offline.html" prefetch className="hidden" aria-hidden tabIndex={-1} />
        <main>{children}</main>
        <Toaster
          toastOptions={{
            duration: 4000,
            error: { duration: 6000 },
          }}
        />
      </body>
    </html>
  );
}
