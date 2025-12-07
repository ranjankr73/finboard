import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FinBoard - Custom Finance Dashboard",
  description:
    "A customizable finance dashboard builder with real-time data widgets",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <script dangerouslySetInnerHTML={{ __html: `try{(function(){var raw=localStorage.getItem('theme-storage');if(!raw) return;var parsed=JSON.parse(raw);var theme=(parsed && (parsed.theme|| (parsed.state && parsed.state.theme)))||null;if(theme&& (theme==='dark'||theme==='light')){document.documentElement.classList.remove('light','dark');document.documentElement.classList.add(theme);document.documentElement.style.colorScheme=theme;}})();}catch(e){};` }} />
        <Header />
        <main className="min-h-screen">{children}</main>
      </body>
    </html>
  );
}
