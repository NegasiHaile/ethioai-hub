import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import { GitHubIcon, ObeliskIcon } from "@/components/Icons";
import { absUrl, KEYWORDS, REPO_URL, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = localFont({ src: "./fonts/GeistVF.woff", variable: "--font-geist-sans", weight: "100 900" });
const geistMono = localFont({ src: "./fonts/GeistMonoVF.woff", variable: "--font-geist-mono", weight: "100 900" });

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  keywords: KEYWORDS,
  applicationName: SITE_NAME,
  authors: [{ name: "EthioAI Hub contributors", url: REPO_URL }],
  category: "technology",
  alternates: {
    canonical: absUrl("/"),
    types: { "text/plain": absUrl("/llms.txt"), "application/json": absUrl("/catalog.json") },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: absUrl("/"),
    locale: "en_US",
    images: [{ url: absUrl("/og.png"), width: 1200, height: 630, alt: SITE_TITLE }],
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION, images: [absUrl("/og.png")] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" } },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf9" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0e0d" },
  ],
};

// Applies the saved or system theme before paint to avoid a flash.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} flex min-h-screen flex-col font-sans`}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg">
          Skip to content
        </a>
        <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-[88rem] items-center gap-6 px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-accent-fg" aria-hidden>
                <ObeliskIcon width={18} height={18} />
              </span>
              EthioAI Hub
            </Link>
            <nav className="flex items-center gap-1 text-sm text-muted">
              <Link href="/about" className="rounded-md px-2.5 py-1.5 hover:text-fg">
                About
              </Link>
            </nav>
            <div className="ml-auto flex items-center gap-1">
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-fg" aria-label="Source on GitHub">
                <GitHubIcon width={18} height={18} />
              </a>
              <ThemeToggle />
            </div>
          </div>
        </header>
        <main id="main" className="flex-1">
          {children}
        </main>
        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-[88rem] flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>
              EthioAI Hub: an open index of AI resources for Ethiopian languages.{" "}
              <Link href="/browse" className="text-accent hover:underline">
                All resources A–Z
              </Link>
            </p>
            <p>
              Missing something?{" "}
              <a href={`${REPO_URL}/issues/new`} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                Suggest a resource
              </a>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
