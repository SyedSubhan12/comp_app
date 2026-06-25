import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Python Mastery — Practice, Track, and Battle",
  description: "A Python learning dashboard for tracking progress, studying weekly curriculum, and competing on the leaderboard.",
  keywords: ["Python", "learning", "curriculum", "mastery", "battle", "Next.js", "React"],
  authors: [{ name: "Python Mastery" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "Python Mastery",
    description: "Practice Python with a guided curriculum, progress tracking, and battle mode.",
    url: "https://localhost:3000",
    siteName: "Python Mastery",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Python Mastery",
    description: "Practice Python with a guided curriculum, progress tracking, and battle mode.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
