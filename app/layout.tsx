import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from '@/context/AuthContext';
import { OrganizationProvider } from '@/context/organizationProvider';
import { Toaster } from '@/components/ui/sonner';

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
      <body className="min-h-full flex flex-col bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:4rem_4rem] font-mono selection:bg-emerald-500 selection:text-black">
        <ThemeProvider attribute="class" forcedTheme="dark" defaultTheme="dark">
          <AuthProvider>
            <OrganizationProvider>{children}</OrganizationProvider>
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
