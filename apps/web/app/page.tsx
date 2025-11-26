import Link from 'next/link';
import { Button, Card } from '@future-creator/ui';

const featurePillars = [
  {
    title: 'Vietnam-ready exports',
    description: 'Switch between English and Vietnamese from a single resume source.',
    badge: 'EN · VI',
    icon: '🌏'
  },
  {
    title: 'Rubric-based AI feedback',
    description: 'Structured score and suggestions in under five seconds.',
    badge: '< 5s',
    icon: '⚡️'
  },
  {
    title: 'Recruiter-friendly templates',
    description: 'Three clean PDF layouts with live preview before download.',
    badge: '3 templates',
    icon: '📝'
  }
];

const steps = [
  {
    title: 'Import',
    description: 'Upload LinkedIn exports, PDFs, or raw text and hydrate the shared ResumeSchema instantly.',
    href: '/import'
  },
  {
    title: 'Improve',
    description: 'Edit every section, reorder experience, and run rubric-based AI scoring on demand.',
    href: '/improve'
  },
  {
    title: 'Export',
    description: 'Pick a polished template, preview the PDF inline, and share with recruiters in seconds.',
    href: '/export'
  }
];

const benefits = [
  {
    title: 'Vietnam-ready localization',
    description: 'Switch between English and Vietnamese exports without losing tone or formatting.'
  },
  {
    title: 'Rubric-based AI feedback',
    description: 'Actionable scoring across clarity, impact, and keywords so you know what to fix next.'
  },
  {
    title: 'Real templates recruiters like',
    description: 'Three premium layouts with live previews—no more guessing how your PDF will look.'
  },
  {
    title: 'Privacy-first by design',
    description: 'Your uploads never train our models. PII is redacted before LLM calls.'
  },
  {
    title: 'Canonically structured data',
    description: 'All flows map to the same ResumeSchema, so AI, UI, and exports stay in sync.'
  },
  {
    title: 'Built for fast iteration',
    description: 'Live editing, instant scoring, and export-ready assets keep you shipping within minutes.'
  }
];

export default function HomePage() {
  return (
    <main className="bg-gradient-to-b from-white via-slate-50 to-slate-100 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <div className="container flex flex-col gap-20 py-16">
        <section className="grid gap-10 lg:grid-cols-[1.05fr,0.95fr]">
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-wide text-blue-600">
              <span className="badge bg-white/80 text-blue-600 dark:bg-slate-900/70">Future Creator · CV Craft</span>
              <span className="badge bg-white/80 text-slate-500 dark:bg-slate-900/70 dark:text-slate-300">
                Privacy-first resume intelligence
              </span>
            </div>
            <h1 className="text-4xl font-semibold leading-tight text-slate-900 dark:text-white md:text-5xl">
              Import, improve, and export a role-ready resume in minutes.
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-300">
              Centralize every edit in a canonical ResumeSchema, get rubric-based AI feedback in English & Vietnamese, and download stunning PDF templates recruiters actually read.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/import">
                <Button className="transition hover:scale-[1.02] hover:shadow-xl">Start free · Import</Button>
              </Link>
              <Link
                href="#steps"
                className="group inline-flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3 text-left text-sm font-medium text-slate-700 shadow hover:border-blue-200 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-blue-500"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-lg text-blue-600 dark:bg-blue-500/20 dark:text-blue-100">
                  ↺
                </span>
                <span className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">See flow</span>
                  <span>View how it works</span>
                </span>
                <span className="ml-1 text-base transition group-hover:translate-x-1">→</span>
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {featurePillars.map((pillar) => (
                <Card
                  key={pillar.title}
                  className="group flex flex-col gap-3 rounded-2xl border-slate-200 p-5 shadow-lg shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-2xl dark:border-slate-800"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-100 text-xl dark:bg-blue-500/20">
                      {pillar.icon}
                    </span>
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-100">
                      {pillar.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{pillar.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{pillar.description}</p>
                </Card>
              ))}
            </div>
          </div>
          <Card className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-slate-50 to-blue-200 p-0 shadow-2xl dark:border-transparent dark:from-blue-600 dark:via-indigo-600 dark:to-slate-900">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.6),_transparent_65%)] dark:bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.25),_transparent_55%)]" />
            <div className="relative flex h-full flex-col gap-6 p-8 text-slate-900 dark:text-white">
              <div>
                <p className="text-sm uppercase tracking-wide text-blue-500 dark:text-blue-100">Live preview</p>
                <h2 className="text-2xl font-semibold">Resume snapshot</h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-blue-100/80">
                  Sample data rendered through the ResumeSchema and ready for export.
                </p>
              </div>
              <div className="rounded-2xl bg-white/70 p-4 text-sm leading-relaxed text-slate-700 shadow-inner dark:bg-white/10 dark:text-blue-50">
                <div className="flex items-center justify-between text-xs uppercase tracking-wide text-blue-200">
                  <span>Experience</span>
                  <span>Score 82</span>
                </div>
                <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">Alex Future — Product Designer</p>
                <p className="text-slate-600 dark:text-blue-100/90">
                  Led redesign of Orbit Labs workspace, improving activation by 28% and weekly retention by 16%.
                </p>
                <div className="mt-4 space-y-2 text-slate-600 dark:text-blue-100/90">
                  <p>• Rebuilt component library adopted across 4 product lines.</p>
                  <p>• Introduced design ops rituals cutting delivery time by 30%.</p>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-white/40 bg-white/80 p-3 text-sm text-slate-700 shadow dark:border-white/20 dark:bg-white/10 dark:text-blue-50">
                  <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-blue-100/70">Selected template</p>
                  <p className="text-lg font-semibold text-slate-900 dark:text-white">Clean Professional</p>
                </div>
                <div className="rounded-xl border border-white/40 bg-white/80 p-3 text-sm text-slate-700 shadow dark:border-white/20 dark:bg-white/10 dark:text-blue-50">
                  <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-blue-100/70">Locale</p>
                  <p className="text-lg font-semibold text-slate-900 dark:text-white">EN · VI</p>
                </div>
              </div>
            </div>
          </Card>
        </section>

        <section id="steps" className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">How it works</p>
            <h2 className="text-3xl font-semibold text-slate-900 dark:text-white">Three steps to ship your resume</h2>
            <p className="max-w-2xl text-slate-600 dark:text-slate-300">
              Every action syncs to the canonical ResumeSchema so AI insights, the editor, and exports stay in lockstep.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <Card key={step.title} className="flex flex-col gap-4 rounded-2xl border-slate-200/70 p-6 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-blue-600">Step {index + 1}</span>
                  <Link href={step.href} className="text-sm font-semibold text-blue-600">
                    Open →
                  </Link>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{step.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">{step.description}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Why teams switch</p>
            <h2 className="text-3xl font-semibold text-slate-900 dark:text-white">Benefits built for modern candidates</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {benefits.map((benefit) => (
              <Card key={benefit.title} className="flex flex-col gap-2 rounded-2xl border-slate-200/70 p-5 dark:border-slate-800">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-200">
                  •
                </span>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{benefit.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">{benefit.description}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-slate-50/80 p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300">
          <p>
            Designed for students and early-career talent in Vietnam who are just getting started with LinkedIn. Future
            Creator bridges the gap with localized guidance, bilingual exports, and a privacy promise you can trust.
          </p>
        </section>
      </div>
    </main>
  );
}
