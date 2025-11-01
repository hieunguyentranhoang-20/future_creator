import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Future Creator",
  description: "AI-powered resume and LinkedIn optimizer with privacy-first design.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <div className="navbar">
            <a href="/">Future Creator</a>
            <nav className="nav-links" aria-label="Primary">
              <a href="/privacy">Privacy</a>
              <a href="https://github.com/" target="_blank" rel="noreferrer">
                GitHub
              </a>
            </nav>
          </div>
          <main>{children}</main>
          <footer className="footer">© {new Date().getFullYear()} Future Creator. Privacy-first resume intelligence.</footer>
        </Providers>
      </body>
    </html>
  );
}
