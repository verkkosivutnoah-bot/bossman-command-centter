import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bossman Command Center · Selora",
  description: "Agent ops dashboard for Selora — AI receptionists for SMBs."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg text-text antialiased">{children}</body>
    </html>
  );
}
