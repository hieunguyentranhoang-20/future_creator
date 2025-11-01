'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { Button, Card } from '@future-creator/ui';
import { useResumeStore } from '@/lib/store/resume-store';
import { ResumeBasics } from '@/lib/resume';

export default function ImportPage() {
  const { resume, setBasics, hydrate, setSkills } = useResumeStore(
    (state) => ({
      resume: state.resume,
      setBasics: state.setBasics,
      hydrate: state.hydrate,
      setSkills: state.setSkills
    })
  );

  const [form, setForm] = useState<ResumeBasics>(resume.basics);
  const [skills, setSkillsInput] = useState(resume.skills.join(', '));
  const [rawText, setRawText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(resume.basics);
    setSkillsInput(resume.skills.join(', '));
  }, [resume.basics, resume.skills]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setBasics(form);
    setSkills(
      skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean)
    );
  };

  const handleSampleImport = async () => {
    try {
      setIsImporting(true);
      const response = await fetch('/api/import/sample');
      if (!response.ok) {
        throw new Error('Unable to load sample resume');
      }
      const data = await response.json();
      hydrate(data.resume);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setIsImporting(false);
    }
  };

  const handleParseRaw = async () => {
    if (!rawText.trim()) {
      setError('Paste some resume text to parse.');
      return;
    }

    try {
      setIsParsing(true);
      setError(null);
      const response = await fetch('/api/import/text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ text: rawText })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message ?? 'Parsing failed');
      }

      const data = await response.json();
      hydrate(data.resume);
      setRawText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Parsing failed');
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-10 px-6 py-12">
      <header className="flex flex-col gap-2">
        <Link href="/" className="text-sm font-medium text-blue-600">
          ← Back home
        </Link>
        <div>
          <h1 className="text-3xl font-semibold">Step 1 · Import your starting point</h1>
          <p className="mt-2 max-w-2xl text-sm text-gray-600">
            Bring in your latest resume by loading a sample, pasting text, or updating core basics manually. Everything syncs into the shared resume state.
          </p>
        </div>
      </header>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <section className="grid gap-6 md:grid-cols-[2fr,1fr]">
        <Card className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Manual basics</h2>
            <Link href="/improve" className="text-sm font-medium text-blue-600">
              Continue →
            </Link>
          </div>
          <form className="grid gap-4" onSubmit={handleSubmit}>
            <div className="grid gap-2">
              <label htmlFor="name" className="text-sm font-medium text-gray-700">
                Full name
              </label>
              <input
                id="name"
                name="name"
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="headline" className="text-sm font-medium text-gray-700">
                Headline
              </label>
              <input
                id="headline"
                name="headline"
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                value={form.headline}
                onChange={(event) => setForm({ ...form, headline: event.target.value })}
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2 sm:gap-4">
              <div className="grid gap-2">
                <label htmlFor="email" className="text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <label htmlFor="phone" className="text-sm font-medium text-gray-700">
                  Phone
                </label>
                <input
                  id="phone"
                  name="phone"
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <label htmlFor="location" className="text-sm font-medium text-gray-700">
                Location
              </label>
              <input
                id="location"
                name="location"
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                value={form.location}
                onChange={(event) => setForm({ ...form, location: event.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="summary" className="text-sm font-medium text-gray-700">
                Summary
              </label>
              <textarea
                id="summary"
                name="summary"
                rows={4}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                value={form.summary}
                onChange={(event) => setForm({ ...form, summary: event.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="skills" className="text-sm font-medium text-gray-700">
                Skills (comma separated)
              </label>
              <input
                id="skills"
                name="skills"
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                value={skills}
                onChange={(event) => setSkillsInput(event.target.value)}
              />
            </div>
            <div className="flex items-center gap-3">
              <Button type="submit">Save basics</Button>
              <span className="text-sm text-gray-500">Your resume state updates immediately.</span>
            </div>
          </form>
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Fast start</h2>
          <p className="text-sm text-gray-500">
            Load a trusted sample resume or paste your raw text. We’ll parse it into the shared editor state ready for polish.
          </p>
          <Button onClick={handleSampleImport} disabled={isImporting}>
            {isImporting ? 'Loading sample…' : 'Load sample resume'}
          </Button>
          <div className="grid gap-2">
            <label htmlFor="raw" className="text-sm font-medium text-gray-700">
              Paste resume text
            </label>
            <textarea
              id="raw"
              rows={6}
              placeholder="Paste any resume content here and we will transform it into structured data."
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
              value={rawText}
              onChange={(event) => setRawText(event.target.value)}
            />
          </div>
          <Button onClick={handleParseRaw} disabled={isParsing} variant="secondary">
            {isParsing ? 'Parsing…' : 'Parse & replace'}
          </Button>
        </Card>
      </section>

      <footer className="flex items-center justify-between border-t border-gray-200 pt-6">
        <div className="text-sm text-gray-500">Resume data auto-saves between steps.</div>
        <Link href="/improve">
          <Button>Next: Improve</Button>
        </Link>
      </footer>
    </main>
  );
}
