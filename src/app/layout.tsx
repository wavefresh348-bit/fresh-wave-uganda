import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";
import Providers from "./providers";
import Navbar from "@/components/Navbar"; // <-- IMPORT THIS

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Fresh Wave Uganda",
  description: "Fresh vegetables and raw foodstuffs delivered.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <Navbar /> {/* <-- ADD THIS */}
          <main className="min-h-screen">
            {children}
          </main>
        </Providers>
        <Footer />
      </body>
    </html>
  );
}