'use client';

import Link from 'next/link';
import TemplatePicker from '@/components/TemplatePicker';

export default function ExportPage() {
  return (
    <main className="bg-slate-50 py-12 text-slate-900 dark:bg-slate-950 dark:text-slate-50">
      <div className="container">
        <div className="mx-auto max-w-6xl space-y-8 rounded-[36px] border border-slate-200 bg-white/95 px-8 py-10 shadow-2xl shadow-slate-200/70 dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-slate-950/60">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <Link href="/improve" className="text-sm font-medium text-blue-600">
                ← Back to improve
              </Link>
              <div>
                <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Step 3 · Export & share</h1>
                <p className="mt-2 max-w-3xl text-sm text-gray-600 dark:text-slate-300">
                  Pick a template, preview the final PDF, and download a polished resume ready for recruiters.
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
              <p className="font-semibold text-slate-900 dark:text-white">Pro tip</p>
              <p>Export once in EN + VN to cover both recruiter audiences.</p>
            </div>
          </header>
          <TemplatePicker />
          <div className="grid gap-4 md:grid-cols-3">
            {[{ title: 'Share-ready downloads', copy: 'Each export includes PDF + PNG preview links so you can drop them into email or chat instantly.' }, { title: 'Secure by default', copy: 'Links expire after 24 hours and are never indexed. Regenerate anytime from the Export step.' }, { title: 'Brand-safe templates', copy: 'Three recruiter-approved layouts tuned for EN/VN typography and ATS parsing.' }].map((card) => (
              <div key={card.title} className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
                <p className="text-base font-semibold text-slate-900 dark:text-white">{card.title}</p>
                <p className="mt-2">{card.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
