import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from '@/context/AuthContext';
import { OrganizationProvider } from '@/context/organizationProvider';
import { Toaster } from '@/components/ui/sonner';
import HomeNav from '@/components/home.tsx/Nav';
import { Footer } from './page';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RADAR — Attack Surface Intelligence & Passive OSINT",
  description:
    "Continuous perimeter security monitoring, external attack surface discovery, and historical infrastructure mutation tracking for enterprise security teams and auditors.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-[#f2f4f7] text-[#1a1f26] font-sans selection:bg-blue-600 selection:text-white">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            <OrganizationProvider>
              <div className="max-w-6xl mx-auto px-4 pt-4 w-full">
                <HomeNav />
              </div>
              <main className="flex-1">
                {children}
              </main>
              <Footer />
              <Toaster />
            </OrganizationProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
