import type { Metadata } from "next";
import { Anek_Devanagari, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { AccountSync } from "@/components/account";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const hindi = Anek_Devanagari({
  variable: "--font-hindi",
  subsets: ["devanagari"],
});

export const metadata: Metadata = {
  title: { default: "PrepPulsePro: mock tests for government exams", template: "%s | PrepPulsePro" },
  description:
    "Practise for SSC, Railway, Banking, UPSC, teaching, defence and police exams in a real exam screen with sectional tests, full mock tests and live exams.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${jakarta.variable} ${hindi.variable} h-full antialiased`}>
      <body suppressHydrationWarning className="flex min-h-full flex-col">{children}<AccountSync /></body>
    </html>
  );
}
