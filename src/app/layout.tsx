import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import CelestialCanvas from "@/components/CelestialCanvas";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Creator Media Kit | AA",
  description:
    "Creator audience demographics and brand sponsorship management by AA.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="scroll-smooth bg-[#050508]"
      suppressHydrationWarning
    >
      <body
        className={`${inter.className} min-h-screen bg-transparent text-[#F4F6FA] antialiased`}
      >
        <CelestialCanvas />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}