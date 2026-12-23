import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { Suspense } from "react";

import { AuthProvider } from "@/components/auth/auth-provider";
import { SavedSpecialistsProvider } from "@/components/patient/saved-specialists-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteHeaderFallback } from "@/components/layout/site-header-fallback";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { Toaster } from "@/components/shared/toaster";
import { env } from "@/lib/env";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(env.appUrl),
  title: {
    default: `${env.appName} | Care coordination that keeps up with life`,
    template: `%s | ${env.appName}`,
  },
  description:
    "WeCare brings appointments, care team conversations, and everyday health routines into one clear, dependable workspace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-background font-sans text-foreground antialiased">
        <ThemeProvider>
          <AuthProvider>
            <SavedSpecialistsProvider>
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-control focus:bg-primary focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                Skip to main content
              </a>
              <Suspense fallback={<SiteHeaderFallback />}>
                <SiteHeader />
              </Suspense>
              <main
                id="main-content"
                tabIndex={-1}
                className="flex-1 scroll-mt-24 outline-none"
              >
                {children}
              </main>
              <SiteFooter />
              <Toaster />
            </SavedSpecialistsProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
