import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Driftwatch",
  description: "External attack surface monitoring — detect leaked secrets, shadow APIs, and known CVEs before attackers do.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" className="h-full">
        <body className={`${inter.className} min-h-full`}>{children}</body>
      </html>
    </ClerkProvider>
  );
}
