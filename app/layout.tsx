import type { Metadata } from "next";
import Link from "next/link";
import "./lab.css";
import "./portfolio.css";

export const metadata: Metadata = {
  metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
  alternates: process.env.SITE_URL ? { canonical: "./" } : undefined,
  title: { default: "Muhammad Waleed — Intelligence in Motion", template: "%s · Muhammad Waleed" },
  description: "AI engineer Muhammad Waleed explores explainable machine learning, enterprise retrieval and agentic systems through case studies and interactive experiments.",
  authors: [{ name: "Muhammad Waleed" }],
  openGraph: { type: "website", siteName: "Intelligence in Motion",
    images: process.env.SITE_URL ? [{url:"/art/filament.webp", alt:"A folded field of cyan filaments"}] : undefined },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth"><body>
    <a className="skip-link" href="#content-start">Skip to content</a>
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label="Muhammad Waleed, home"><span className="mw-mark" aria-hidden="true" /><span>Muhammad Waleed</span></Link>
      <nav aria-label="Main navigation"><Link href="/#work">Work</Link><Link href="/lab">Lab</Link><Link href="/#about">About</Link><Link href="/#contact">Contact</Link></nav>
    </header>
    <div id="content-start" tabIndex={-1}>{children}</div>
    <footer className="site-foot"><span>Muhammad Waleed</span><Link href="/">Intelligence in Motion</Link><a href="#content-start">Back to top ↑</a></footer>
  </body></html>;
}
