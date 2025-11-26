'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button, Card } from '@future-creator/ui';
import { formatLinkedInProfile } from '@/lib/api';
import { sanitizeResume, useResumeStore } from '@/lib/resume';

const emptyProfile = {
  headline: '',
  about: '',
  experience: [] as { title: string; company: string; description: string }[],
  skills: [] as string[]
};

export default function LinkedInPage() {
  const { resume, targetRole } = useResumeStore((state) => ({ resume: state.resume, targetRole: state.targetRole }));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<{ en: typeof emptyProfile; vi: typeof emptyProfile } | null>(null);

  const generateProfile = async () => {
    if (!resume.summary && resume.experience.length === 0) {
      setError('Import or improve your resume first.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await formatLinkedInProfile({ resume: sanitizeResume(resume), targetRole });
      setProfile({
        en: {
          headline: response.profile.headlineEn.text,
          about: response.profile.aboutEn.text,
          experience: response.profile.experienceEn.map((exp) => ({
            title: `${exp.title} · ${exp.company}`,
            company: exp.company,
            description: exp.description
          })),
          skills: response.profile.skillsEn
        },
        vi: {
          headline: response.profile.headlineVi.text,
          about: response.profile.aboutVi.text,
          experience: response.profile.experienceVi.map((exp) => ({
            title: `${exp.title} · ${exp.company}`,
            company: exp.company,
            description: exp.description
          })),
          skills: response.profile.skillsVi
        }
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to format profile right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderColumn = (label: string, data: typeof emptyProfile, locale: 'en' | 'vi') => (
    <Card className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-600">{label}</p>
          <p className="text-xs text-slate-500">Copy-ready LinkedIn content</p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => navigator.clipboard.writeText(`${data.headline}\n\n${data.about}`)}
        >
          Copy all {locale.toUpperCase()}
        </Button>
      </div>
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-wide text-slate-500">Headline</p>
        <textarea className="input" value={data.headline} readOnly rows={2} />
      </div>
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-wide text-slate-500">About</p>
        <textarea className="input" value={data.about} readOnly rows={6} />
      </div>
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-wide text-slate-500">Experience highlights</p>
        <div className="space-y-3">
          {data.experience.map((exp) => (
            <div key={`${locale}-${exp.title}`} className="rounded-2xl border border-slate-200/70 bg-white/80 p-3 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
              <p className="font-semibold text-slate-900 dark:text-white">{exp.title}</p>
              <p>{exp.description}</p>
              <Button
                size="sm"
                variant="ghost"
                className="mt-2"
                onClick={() => navigator.clipboard.writeText(`${exp.title}\n${exp.description}`)}
              >
                Copy section
              </Button>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-wide text-slate-500">Key skills</p>
        <div className="flex flex-wrap gap-2">
          {data.skills.map((skill) => (
            <span key={`${locale}-${skill}`} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {skill}
            </span>
          ))}
        </div>
      </div>
    </Card>
  );

  if (!resume.summary && resume.experience.length === 0) {
    return (
      <main className="container flex min-h-screen items-center justify-center py-12 text-slate-900 dark:text-slate-50">
        <Card className="max-w-lg text-center">
          <p>Import or improve your resume first, then return here for the profile optimizer.</p>
          <div className="mt-4 flex justify-center gap-3">
            <Link href="/import">
              <Button>Go to Import</Button>
            </Link>
            <Link href="/improve">
              <Button variant="secondary">Go to Improve</Button>
            </Link>
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="bg-slate-50 py-12 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="container">
        <div className="mx-auto max-w-6xl space-y-8 rounded-[36px] border border-slate-200 bg-white/95 px-8 py-10 shadow-2xl shadow-slate-200/70 dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-slate-950/60">
          <header className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-blue-600">Profile optimizer</p>
            <h1 className="text-3xl font-semibold">Optimize your LinkedIn / online profile</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              We’ll create EN + VI content that mirrors your resume voice, ready to paste into LinkedIn or any online profile.
            </p>
            <div className="flex gap-3">
              <Button onClick={generateProfile} disabled={loading}>
                {loading ? 'Generating…' : profile ? 'Refresh content' : 'Generate profile'}
              </Button>
              {error ? <span className="text-sm text-red-600">{error}</span> : null}
            </div>
          </header>
          {profile ? (
            <div className="grid gap-6 lg:grid-cols-2">
              {renderColumn('English', profile.en, 'en')}
              {renderColumn('Vietnamese', profile.vi, 'vi')}
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white/80 p-6 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
              {loading ? 'Generating profile content…' : 'Click “Generate profile" to fetch suggestions.'}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
