import type { Metadata } from "next";
import { Anek_Devanagari, Anek_Latin } from "next/font/google";
import "./globals.css";

const anek = Anek_Latin({ variable: "--font-anek", subsets: ["latin", "latin-ext"] });
const anekHindi = Anek_Devanagari({
  variable: "--font-anek-hindi",
  subsets: ["devanagari"],
});

export const metadata: Metadata = {
  title: { default: "PrepPulsePro: SSC mock tests", template: "%s | PrepPulsePro" },
  description:
    "Practise SSC CGL, CHSL, MTS, CPO and GD in a real exam screen with sectional tests, full mock tests and live exams.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${anek.variable} ${anekHindi.variable} h-full antialiased`}>
      <body suppressHydrationWarning className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
