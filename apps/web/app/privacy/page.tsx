import fs from 'fs/promises';
import path from 'path';

import ReactMarkdown from 'react-markdown';

async function loadPrivacyDocument(): Promise<string | null> {
  const filePath = path.join(process.cwd(), 'docs', 'privacy.md');

  try {
    return await fs.readFile(filePath, 'utf-8');
  } catch (error) {
    console.error('[privacy] Failed to read privacy.md', error);
    return null;
  }
}

export default async function PrivacyPage() {
  const content = await loadPrivacyDocument();

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 py-12 text-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:text-slate-100" aria-labelledby="privacy-heading">
      <div className="container">
        <div className="mx-auto max-w-4xl space-y-6 rounded-[36px] border border-slate-200/80 bg-white/95 px-8 py-10 shadow-2xl shadow-slate-200/70 dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-slate-950/70">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-300">Future Creator · Privacy</p>
            <h1 id="privacy-heading" className="text-4xl font-semibold">Privacy Policy</h1>
            <p className="text-base text-slate-600 dark:text-slate-300">
              We built Future Creator with a privacy-first promise. Review the latest policy below or reach out at privacy@futurecreator.app.
            </p>
          </div>

          <section className="prose max-w-none rounded-3xl border border-slate-200/70 bg-white p-8 text-slate-800 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100">
            {content ? (
              <ReactMarkdown>{content}</ReactMarkdown>
            ) : (
              <div className="flex items-center gap-3 rounded-2xl border border-amber-200/60 bg-amber-50/80 px-4 py-3 text-sm text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
                <span role="img" aria-hidden>
                  ⚠️
                </span>
                Privacy policy is temporarily unavailable. Please check back later.
              </div>
            )}
          </section>

          <div className="rounded-2xl border border-slate-200/80 bg-white/70 px-6 py-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Questions or requests?</p>
            <p>
              Email <a href="mailto:privacy@futurecreator.app" className="font-semibold text-blue-600 dark:text-blue-300">privacy@futurecreator.app</a> and we’ll respond within 7 days.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
