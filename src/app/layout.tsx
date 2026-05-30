import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SnapEvent — AI-Powered Event Photo Delivery",
  description:
    "Receive your personalized event photos instantly using AI face recognition. Scan QR, register your face, get your photos automatically.",
  keywords: ["event photography", "AI face recognition", "photo delivery", "wedding photos", "corporate events"],
  openGraph: {
    title: "SnapEvent — AI-Powered Event Photo Delivery",
    description: "Receive your personalized event photos instantly using AI face recognition.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
