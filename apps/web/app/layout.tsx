import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

import './globals.css';
import { Providers } from './providers';
import { ThemeToggle } from '@/components/ThemeToggle';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: "Future Creator",
  description: "AI-powered resume and LinkedIn optimizer with privacy-first design.",
};

const themeInitScript = `(()=>{try{const key='future-creator-theme';const stored=localStorage.getItem(key);const prefers=window.matchMedia('(prefers-color-scheme: dark)').matches;const theme=stored==='light'||stored==='dark'?stored:(prefers?'dark':'light');const root=document.documentElement;root.classList.remove('dark');if(theme==='dark'){root.classList.add('dark');root.style.colorScheme='dark';}else{root.style.colorScheme='light';}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${inter.className} min-h-screen bg-slate-50 text-slate-900 antialiased transition-colors dark:bg-slate-950 dark:text-slate-100`}>
        <Providers>
          <div className="flex min-h-screen flex-col">
            <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 shadow-[0_4px_30px_rgba(15,23,42,0.08)] backdrop-blur dark:border-slate-800/80 dark:bg-slate-900/80 dark:shadow-[0_4px_30px_rgba(15,23,42,0.5)]">
              <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
                <a href="/" className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  Future Creator · <span className="text-slate-500 dark:text-slate-400">CV Craft</span>
                </a>
                <nav className="flex items-center gap-4 text-sm font-medium" aria-label="Primary">
                  <div className="flex items-center gap-2">
                    {[
                      { href: '/import', label: 'Import' },
                      { href: '/improve', label: 'Improve' },
                      { href: '/export', label: 'Export' }
                    ].map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        className="rounded-full border border-transparent px-3 py-1.5 text-slate-600 transition hover:border-blue-100 hover:bg-blue-50 hover:text-blue-700 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                      >
                        {item.label}
                      </a>
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    <ThemeToggle />
                    <a
                      href="/import"
                      className="rounded-full bg-blue-600 px-4 py-2 text-white shadow-lg shadow-blue-600/20 transition hover:scale-[1.02] hover:bg-blue-500 dark:bg-blue-500 dark:hover:bg-blue-400"
                    >
                      Start free
                    </a>
                  </div>
                </nav>
              </div>
            </header>
            <main className="flex-1">{children}</main>
            <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-sm text-slate-500 dark:text-slate-400">
                <span>© {new Date().getFullYear()} Future Creator</span>
                <div className="flex items-center gap-4">
                  <span>Privacy-first resume intelligence</span>
                  <a
                    href="/privacy"
                    className="rounded-full border border-slate-200 px-4 py-1.5 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:bg-slate-800"
                  >
                    Privacy
                  </a>
                </div>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
